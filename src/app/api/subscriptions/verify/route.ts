import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import {
  cancelRazorpaySubscription,
  fetchRazorpaySubscription,
  verifyRazorpaySubscriptionSignature,
} from "@/lib/payments/razorpay-subscriptions";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";

function computePeriodEnd(start: Date, interval: string): Date {
  const end = new Date(start);
  if (interval === "YEARLY") {
    end.setUTCFullYear(end.getUTCFullYear() + 1);
  } else {
    end.setUTCMonth(end.getUTCMonth() + 1);
  }
  return end;
}

export async function POST(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const rl = checkRateLimit(`sub-verify:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    const providerSubscriptionId = body.razorpay_subscription_id;
    const providerPaymentId = body.razorpay_payment_id;
    const signature = body.razorpay_signature;
    if (
      typeof providerSubscriptionId !== "string" ||
      typeof providerPaymentId !== "string" ||
      typeof signature !== "string" ||
      !/^sub_[A-Za-z0-9]+$/.test(providerSubscriptionId) ||
      !/^pay_[A-Za-z0-9]+$/.test(providerPaymentId) ||
      !/^[A-Fa-f0-9]{64}$/.test(signature)
    ) {
      return NextResponse.json(
        { error: "Incomplete subscription verification payload" },
        { status: 400 }
      );
    }

    const subscription = await prisma.subscription.findFirst({
      where: {
        providerSubId: providerSubscriptionId,
        userId: user.id,
      },
      include: { plan: true },
    });
    if (!subscription) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
    }

    if (
      !verifyRazorpaySubscriptionSignature({
        paymentId: providerPaymentId,
        subscriptionId: providerSubscriptionId,
        signature,
      })
    ) {
      return NextResponse.json(
        { error: "Subscription signature verification failed" },
        { status: 400 }
      );
    }

    let updated =
      subscription.status === "CREATED"
        ? await prisma.subscription.update({
            where: { id: subscription.id },
            data: { status: "AUTHENTICATED" },
            include: { plan: true },
          })
        : subscription;

    // Server-side authoritative status sync with Razorpay API in case webhook delivery is delayed
    if (updated.status !== "ACTIVE") {
      const remoteSub = await fetchRazorpaySubscription(providerSubscriptionId).catch(
        () => null
      );
      if (remoteSub && remoteSub.status === "active" && (remoteSub.paid_count ?? 0) >= 1) {
        const periodStart = remoteSub.current_start
          ? new Date(remoteSub.current_start * 1000)
          : new Date();
        const periodEnd = remoteSub.current_end
          ? new Date(remoteSub.current_end * 1000)
          : computePeriodEnd(periodStart, updated.interval);

        const priorActive = await prisma.subscription.findMany({
          where: {
            userId: user.id,
            status: "ACTIVE",
            id: { not: updated.id },
          },
          select: { id: true, providerSubId: true },
        });
        for (const oldSub of priorActive) {
          if (oldSub.providerSubId) {
            await cancelRazorpaySubscription(oldSub.providerSubId).catch(() => {});
          }
        }
        await prisma.subscription.updateMany({
          where: { userId: user.id, status: "ACTIVE", id: { not: updated.id } },
          data: { status: "CANCELED", canceledAt: new Date(), checkoutLockUserId: null },
        });

        updated = await prisma.subscription.update({
          where: { id: updated.id },
          data: {
            status: "ACTIVE",
            checkoutLockUserId: null,
            currentPeriodStart: periodStart,
            currentPeriodEnd: periodEnd,
          },
          include: { plan: true },
        });
      }
    }

    return NextResponse.json({
      success: true,
      status: updated.status,
      accessActive:
        updated.status === "ACTIVE" && updated.currentPeriodEnd.getTime() > Date.now(),
    });
  } catch (error) {
    console.error("[Subscription Verify]", error);
    return NextResponse.json(
      { error: "Subscription verification failed" },
      { status: 500 }
    );
  }
}
