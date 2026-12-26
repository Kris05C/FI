import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { formatPaise } from "@/lib/formatters";
import { generatePublicId } from "@/lib/ids";
import { sendRefundRequestAlertEmail } from "@/lib/email/mailer";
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

    const rl = checkRateLimit(`refund-req:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many refund requests. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { orderId, reason, details } = (body && typeof body === "object" ? body : {}) as {
      orderId?: unknown;
      reason?: unknown;
      details?: unknown;
    };

    if (typeof orderId !== "string" || !orderId || typeof reason !== "string" || !reason.trim()) {
      return NextResponse.json(
        { error: "Order ID and refund reason are required" },
        { status: 400 }
      );
    }

    const cleanReason = reason.trim().slice(0, 500);
    const cleanDetails = typeof details === "string" && details.trim() ? details.trim().slice(0, 2000) : undefined;

    // 1. Fetch Order and verify ownership
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
      include: {
        items: { include: { course: { select: { refundWindowDays: true } } } },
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

    if (order.status !== "COMPLETED" && order.status !== "PARTIALLY_REFUNDED") {
      return NextResponse.json(
        { error: "Refunds can only be requested for completed orders" },
        { status: 400 }
      );
    }

    const remainingRefundable = order.grossAmountPaise - order.refundedAmountPaise;
    if (remainingRefundable <= 0) {
      return NextResponse.json(
        { error: "No refundable balance remains on this order" },
        { status: 400 }
      );
    }

    if (order.itemType === "COURSE") {
      const windowDays = order.items[0]?.course?.refundWindowDays ?? 14;
      const ageMs = Date.now() - order.createdAt.getTime();
      if (ageMs > windowDays * 24 * 60 * 60 * 1000) {
        return NextResponse.json(
          { error: `The ${windowDays}-day refund window for this course order has expired.` },
          { status: 400 }
        );
      }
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
    const publicRefundId = generatePublicId("REF");

    const refundRequest = await prisma.refundRequest.create({
      data: {
        publicRefundId,
        orderId: order.id,
        userId: user.id,
        amountPaise: remainingRefundable,
        reason: cleanReason,
        details: cleanDetails,
        status: "requested",
      },
    });

    // 3. User Notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Refund Request Submitted",
        message: `Your refund request ${publicRefundId} for ${order.publicOrderId} has been received and routed to our finance desk.`,
        type: "REFUND_UPDATE",
        linkUrl: "/dashboard/refunds",
      },
    });

    // 4. Notify admins in-app; send the private support email asynchronously.
    const adminUsers = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });
    if (adminUsers.length > 0) {
      await prisma.notification.createMany({
        data: adminUsers
          .filter((a) => a.id !== user.id)
          .map((admin) => ({
            userId: admin.id,
            title: "New Refund Request",
            message: `${publicRefundId} (${formatPaise(remainingRefundable)}) submitted by ${user.name}.`,
            type: "REFUND_UPDATE",
            linkUrl: "/admin/refunds",
          })),
      });
    }

    sendRefundRequestAlertEmail({
      refundId: publicRefundId,
      orderId: order.publicOrderId,
      customerName: user.name,
      customerEmail: user.email,
      amountFormatted: formatPaise(remainingRefundable),
      reason: cleanReason,
      details: cleanDetails,
    }).catch((err) =>
      console.error("[Refund Request] Executive alert email error:", err)
    );

    return NextResponse.json({
      success: true,
      refundRequest: {
        id: refundRequest.id,
        publicRefundId: refundRequest.publicRefundId,
        status: refundRequest.status,
      },
    });
  } catch (error) {
    console.error("Refund request error:", error);
    return NextResponse.json(
      { error: "Failed to submit refund request" },
      { status: 500 }
    );
  }
}
