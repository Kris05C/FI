import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageRefunds } from "@/lib/permissions/rbac";
import { getPaymentAdapter } from "@/lib/payments/adapter";
import { revokeRefundedOrderAccess } from "@/lib/payments/fulfilment";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageRefunds(user.role)) {
      return NextResponse.json({ error: "Forbidden: Admin role required" }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { refundRequestId, action, reviewNotes } = (
      body && typeof body === "object" ? body : {}
    ) as {
      refundRequestId?: unknown;
      action?: unknown;
      reviewNotes?: unknown;
    };

    if (
      typeof refundRequestId !== "string" ||
      !refundRequestId ||
      (action !== "APPROVE" && action !== "REJECT")
    ) {
      return NextResponse.json({ error: "Invalid action or missing refundRequestId" }, { status: 400 });
    }

    const cleanNotes = typeof reviewNotes === "string" && reviewNotes.trim() ? reviewNotes.trim() : undefined;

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

    if (["processing", "refunded", "rejected", "partially_refunded"].includes(refundRequest.status)) {
      return NextResponse.json(
        { error: `Refund request has already been finalized (${refundRequest.status}).` },
        { status: 409 }
      );
    }

    if (action === "REJECT") {
      const updated = await prisma.refundRequest.update({
        where: { id: refundRequestId },
        data: {
          status: "rejected",
          reviewNotes: cleanNotes || "Refund request did not meet eligibility criteria.",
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
            reason: cleanNotes,
          }),
        },
      });

      await prisma.notification.create({
        data: {
          userId: refundRequest.userId,
          title: "Refund Request Rejected",
          message: `Your refund request ${refundRequest.publicRefundId} was rejected: ${cleanNotes || "Does not meet eligibility criteria."}`,
          type: "REFUND_UPDATE",
          linkUrl: "/dashboard/refunds",
        },
      });

      return NextResponse.json({ success: true, refundRequest: updated });
    }

    // 2. Prevent total refunds from exceeding captured refundable amount
    const remainingRefundable =
      refundRequest.order.grossAmountPaise - refundRequest.order.refundedAmountPaise;
    if (refundRequest.amountPaise > remainingRefundable || remainingRefundable <= 0) {
      return NextResponse.json(
        { error: "Requested refund exceeds remaining captured refundable amount." },
        { status: 400 }
      );
    }

    // 3. Process via Payment Adapter with Idempotency Key
    const primaryPayment = refundRequest.order.payments[0];
    const providerKey = primaryPayment?.provider || "DEMO_SANDBOX";
    const adapter = getPaymentAdapter(providerKey);

    if (!primaryPayment?.providerPaymentId && providerKey !== "DEMO_SANDBOX") {
      return NextResponse.json(
        { error: "No verified provider payment is available for this order" },
        { status: 409 }
      );
    }

    const idempotencyKey = `idemp_rfnd_${refundRequest.id}`;
    const existingTx = await prisma.refundTransaction.findUnique({
      where: { idempotencyKey },
    });

    if (existingTx && (existingTx.status === "COMPLETED" || existingTx.status === "INITIATED")) {
      return NextResponse.json({ success: true, duplicate: true, refundRequest });
    }

    const result = await adapter.initiateRefund({
      providerPaymentId: primaryPayment?.providerPaymentId || `demo_pay_${refundRequest.order.publicOrderId}`,
      amountPaise: refundRequest.amountPaise,
      reason: cleanNotes || refundRequest.reason,
      idempotencyKey,
    });

    if (result.status === "FAILED") {
      await prisma.refundTransaction.upsert({
        where: { idempotencyKey },
        update: { status: "FAILED", rawResponseSafe: JSON.stringify({ message: result.message }) },
        create: {
          refundRequestId: refundRequest.id,
          providerRefundId: result.providerRefundId || null,
          amountPaise: refundRequest.amountPaise,
          idempotencyKey,
          status: "FAILED",
          rawResponseSafe: JSON.stringify({ message: result.message }),
        },
      });

      await prisma.refundRequest.update({
        where: { id: refundRequestId },
        data: { status: "failed", reviewNotes: result.message || "Provider refund failed" },
      });

      return NextResponse.json(
        { error: result.message || "Provider refund initiation failed" },
        { status: 502 }
      );
    }

    // 4. Record RefundTransaction
    await prisma.refundTransaction.upsert({
      where: { idempotencyKey },
      update: {
        providerRefundId: result.providerRefundId,
        status: result.status,
        rawResponseSafe: JSON.stringify({ message: result.message, sandbox: adapter.isSandbox }),
      },
      create: {
        refundRequestId: refundRequest.id,
        providerRefundId: result.providerRefundId,
        amountPaise: refundRequest.amountPaise,
        idempotencyKey,
        status: result.status,
        rawResponseSafe: JSON.stringify({ message: result.message, sandbox: adapter.isSandbox }),
      },
    });

    const isComplete = result.status === "COMPLETED";
    const newTotalRefunded =
      refundRequest.order.refundedAmountPaise + refundRequest.amountPaise;
    const isFullRefund = newTotalRefunded >= refundRequest.order.grossAmountPaise;

    // 5. Update RefundRequest status strictly from provider response
    const finalRequest = await prisma.refundRequest.update({
      where: { id: refundRequestId },
      data: {
        status: isComplete
          ? isFullRefund
            ? "refunded"
            : "partially_refunded"
          : "processing",
        reviewNotes: cleanNotes || "Approved and transmitted to payment provider.",
        reviewedByUserId: user.id,
        reviewedAt: new Date(),
        completedAt: isComplete ? new Date() : null,
      },
    });

    // 6. Update Order status and revoke access on full refund
    if (isComplete) {
      await prisma.order.update({
        where: { id: refundRequest.orderId },
        data: {
          status: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          refundedAmountPaise: newTotalRefunded,
        },
      });
      if (isFullRefund) {
        await revokeRefundedOrderAccess(refundRequest.orderId);
      }
    }

    // 7. Audit Log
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
          providerStatus: result.status,
          idempotencyKey,
        }),
      },
    });

    // 8. Notification
    await prisma.notification.create({
      data: {
        userId: refundRequest.userId,
        title: isComplete ? "Refund Completed" : "Refund Initiated",
        message: isComplete
          ? `Your refund ${refundRequest.publicRefundId} for ${refundRequest.order.publicOrderId} is confirmed by the provider. Settlement timing depends on your bank/UPI network (2–5 business days).`
          : `Your refund ${refundRequest.publicRefundId} has been initiated with the payment provider.`,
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
