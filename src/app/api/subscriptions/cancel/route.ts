import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { cancelRazorpaySubscription } from "@/lib/payments/razorpay-subscriptions";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const subscriptionId = body.subscriptionId;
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
