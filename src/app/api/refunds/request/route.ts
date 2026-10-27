import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, reason, details } = await req.json();

    if (!orderId || !reason) {
      return NextResponse.json(
        { error: "Order ID and refund reason are required" },
        { status: 400 }
      );
    }

    // 1. Fetch Order and verify ownership
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
      include: {
        refundRequests: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "REFUNDED") {
      return NextResponse.json(
        { error: "This order has already been fully refunded" },
        { status: 400 }
      );
    }

    // Check for existing pending or active refund request
    const existingActive = order.refundRequests.find((r) =>
      ["requested", "under_review", "approved", "processing"].includes(r.status)
    );

    if (existingActive) {
      return NextResponse.json(
        {
          error: `A refund request (${existingActive.publicRefundId}) is already under review for this order.`,
        },
        { status: 400 }
      );
    }

    // 2. Generate Public Refund ID
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const publicRefundId = `REF-${new Date().getFullYear()}-${randomSuffix}`;

    const refundRequest = await prisma.refundRequest.create({
      data: {
        publicRefundId,
        orderId: order.id,
        userId: user.id,
        amountPaise: order.grossAmountPaise,
        reason,
        details,
        status: "requested",
      },
    });

    // 3. User Notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Refund Request Submitted",
        message: `Your refund request ${publicRefundId} for ${order.publicOrderId} has been received and will be triaged within 24-48 business hours.`,
        type: "REFUND_UPDATE",
        linkUrl: "/dashboard/refunds",
      },
    });

    return NextResponse.json({
      success: true,
      refundRequest: {
        id: refundRequest.id,
        publicRefundId: refundRequest.publicRefundId,
        status: refundRequest.status,
      },
    });
  } catch (error: any) {
    console.error("Refund request error:", error);
    return NextResponse.json(
      { error: "Failed to submit refund request" },
      { status: 500 }
    );
  }
}
