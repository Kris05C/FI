import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { cancelRazorpaySubscription } from "@/lib/payments/razorpay-subscriptions";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";

export async function POST(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit(`sub-cancel:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many cancellation attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const subscriptionId =
      body && typeof body === "object" ? (body as Record<string, unknown>).subscriptionId : undefined;
    if (typeof subscriptionId !== "string" || !subscriptionId) {
      return NextResponse.json({ error: "subscriptionId is required" }, { status: 400 });
    }

    const sub = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: user.id,
      },
    });

    if (!sub) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
    }

    if (sub.status === "CANCELED" || sub.status === "COMPLETED" || sub.status === "FAILED") {
      return NextResponse.json(
        { error: "This subscription is already closed" },
        { status: 409 }
      );
    }

    if (sub.status === "CREATED" || sub.status === "AUTHENTICATED") {
      const updatedPending = await prisma.subscription.update({
        where: { id: sub.id },
        data: {
          status: "CANCELED",
          cancelAtPeriodEnd: true,
          canceledAt: new Date(),
          checkoutLockUserId: null,
        },
      });
      return NextResponse.json({ success: true, subscription: updatedPending });
    }

    if (sub.cancelAtPeriodEnd) {
      return NextResponse.json({ success: true, subscription: sub });
    }

    if (sub.providerSubId) {
      await cancelRazorpaySubscription(sub.providerSubId);
    }

    const updated = await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        cancelAtPeriodEnd: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Subscription Renewal Canceled",
        message: `Your AI subscription will not renew. Your plan remains active until ${new Date(
          sub.currentPeriodEnd
        ).toLocaleDateString()}.`,
        type: "CANCELLATION",
        linkUrl: "/dashboard/ai-plan",
      },
    });

    return NextResponse.json({ success: true, subscription: updated });
  } catch (error: any) {
    console.error("Cancel subscription error:", error);
    return NextResponse.json(
      { error: "Failed to cancel subscription" },
      { status: 500 }
    );
  }
}
