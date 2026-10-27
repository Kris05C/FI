import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageRefunds } from "@/lib/permissions/rbac";
import { getPaymentAdapter } from "@/lib/payments/adapter";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageRefunds(user.role)) {
      return NextResponse.json({ error: "Forbidden: Admin role required" }, { status: 403 });
    }

    const { refundRequestId, action, reviewNotes } = await req.json();

    if (!refundRequestId || !action || (action !== "APPROVE" && action !== "REJECT")) {
      return NextResponse.json({ error: "Invalid action or missing refundRequestId" }, { status: 400 });
    }

    // 1. Fetch Refund Request
    const refundRequest = await prisma.refundRequest.findUnique({
      where: { id: refundRequestId },
      include: {
        order: {
          include: { payments: true },
        },
      },
    });

    if (!refundRequest) {
      return NextResponse.json({ error: "Refund request not found" }, { status: 404 });
    }

    if (action === "REJECT") {
      const updated = await prisma.refundRequest.update({
        where: { id: refundRequestId },
        data: {
          status: "rejected",
          reviewNotes: reviewNotes || "Refund request did not meet eligibility criteria.",
          reviewedByUserId: user.id,
          reviewedAt: new Date(),
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "REFUND_REJECT",
          resource: "RefundRequest",
          targetId: refundRequestId,
          details: JSON.stringify({
            publicRefundId: refundRequest.publicRefundId,
            reason: reviewNotes,
          }),
        },
      });

      await prisma.notification.create({
        data: {
          userId: refundRequest.userId,
          title: "Refund Request Rejected",
          message: `Your refund request ${refundRequest.publicRefundId} was rejected: ${reviewNotes}`,
          type: "REFUND_UPDATE",
          linkUrl: "/dashboard/refunds",
        },
      });

      return NextResponse.json({ success: true, refundRequest: updated });
    }

    // 2. Action === "APPROVE" -> Process via Payment Adapter with Idempotency Key
    const idempotencyKey = `idemp_rfnd_${refundRequest.id}_${Date.now()}`;
    const adapter = getPaymentAdapter();
    const primaryPayment = refundRequest.order.payments[0];

    const result = await adapter.initiateRefund({
      providerPaymentId: primaryPayment?.providerPaymentId || "demo_pay",
      amountPaise: refundRequest.amountPaise,
      reason: reviewNotes || refundRequest.reason,
      idempotencyKey,
    });

    // 3. Record RefundTransaction
    await prisma.refundTransaction.create({
      data: {
        refundRequestId: refundRequest.id,
        providerRefundId: result.providerRefundId,
        amountPaise: refundRequest.amountPaise,
        idempotencyKey,
        status: result.status,
        rawResponseSafe: JSON.stringify({ message: result.message, sandbox: true }),
      },
    });

    // 4. Update RefundRequest status to "refunded"
    const finalRequest = await prisma.refundRequest.update({
      where: { id: refundRequestId },
      data: {
        status: "refunded",
        reviewNotes: reviewNotes || "Approved and settled by FI Admin.",
        reviewedByUserId: user.id,
        reviewedAt: new Date(),
        completedAt: new Date(),
      },
    });

    // 5. Update Order status
    await prisma.order.update({
      where: { id: refundRequest.orderId },
      data: {
        status: "REFUNDED",
        refundedAmountPaise: refundRequest.amountPaise,
      },
    });

    // 6. Audit Log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "REFUND_APPROVE",
        resource: "RefundRequest",
        targetId: refundRequestId,
        details: JSON.stringify({
          publicRefundId: refundRequest.publicRefundId,
          amountPaise: refundRequest.amountPaise,
          providerRefundId: result.providerRefundId,
          idempotencyKey,
        }),
      },
    });

    // 7. Notification
    await prisma.notification.create({
      data: {
        userId: refundRequest.userId,
        title: "Refund Approved & Initiated",
        message: `Your refund request ${refundRequest.publicRefundId} for ${refundRequest.order.publicOrderId} has been settled. Funds will reflect in 2-5 business days.`,
        type: "REFUND_UPDATE",
        linkUrl: "/dashboard/refunds",
      },
    });

    return NextResponse.json({ success: true, refundRequest: finalRequest });
  } catch (error: any) {
    console.error("Admin refund action error:", error);
    return NextResponse.json({ error: "Failed to process refund action" }, { status: 500 });
  }
}
