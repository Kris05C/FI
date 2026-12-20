import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { verifyRazorpaySubscriptionSignature } from "@/lib/payments/razorpay-subscriptions";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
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

    const updated =
      subscription.status === "CREATED"
        ? await prisma.subscription.update({
            where: { id: subscription.id },
            data: { status: "AUTHENTICATED" },
          })
        : subscription;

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
