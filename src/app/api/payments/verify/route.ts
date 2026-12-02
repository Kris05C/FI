import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter } from "@/lib/payments/adapter";
import { fulfilCompletedOrder } from "@/lib/payments/fulfilment";
import { maskCard, maskUpi } from "@/lib/formatters";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const providerOrderId = body.razorpay_order_id || body.providerOrderId;
    const providerPaymentId = body.razorpay_payment_id || body.providerPaymentId;
    const signature = body.razorpay_signature || body.signature;
    const paymentMethod = body.paymentMethod;
    const rawReference = body.referenceHint;

    if (!providerOrderId || !providerPaymentId || !signature) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findFirst({
      where: {
        OR: [
          { providerOrderId },
          { providerPaymentId: providerOrderId },
        ],
      },
      include: { order: true },
    });

    if (!payment || payment.order.userId !== user.id) {
      return NextResponse.json({ error: "Payment order not found" }, { status: 404 });
    }

    // Idempotent guard: if already completed, return safely
    if (payment.order.status === "COMPLETED" && payment.signatureVerified) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        order: {
          id: payment.orderId,
          publicOrderId: payment.order.publicOrderId,
          grossAmountPaise: payment.order.grossAmountPaise,
          status: payment.order.status,
          isDemo: payment.order.isDemo,
        },
      });
    }

    const adapter = getPaymentAdapter(payment.provider);
    const verified = await adapter.verifyPaymentSignature({
      providerOrderId,
      providerPaymentId,
      signature,
    });

    if (!verified) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });
      await prisma.order.update({
        where: { id: payment.orderId },
        data: { status: "FAILED" },
      });
      return NextResponse.json(
        { error: "Payment signature verification failed" },
        { status: 400 }
      );
    }

    const resolvedMethod =
      paymentMethod === "CARD"
        ? "CARD"
        : paymentMethod === "UPI"
        ? "UPI"
        : payment.paymentMethod === "CARD"
        ? "CARD"
        : "UPI";

    const maskedReference =
      resolvedMethod === "CARD"
        ? maskCard(rawReference || "4242")
        : maskUpi(rawReference || `${user.email.split("@")[0]}@okaxis`);

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        providerOrderId,
        providerPaymentId,
        paymentMethod: resolvedMethod,
        maskedReference,
        status: "SUCCESS",
        signatureVerified: true,
        capturedAt: new Date(),
      },
    });

    await prisma.order.update({
      where: { id: payment.orderId },
      data: { status: "COMPLETED" },
    });

    await fulfilCompletedOrder(payment.orderId);

    return NextResponse.json({
      success: true,
      order: {
        id: payment.orderId,
        publicOrderId: payment.order.publicOrderId,
        grossAmountPaise: payment.order.grossAmountPaise,
        status: "COMPLETED",
        isDemo: payment.order.isDemo,
      },
    });
  } catch (error: any) {
    console.error("[Payment Verify]", error);
    return NextResponse.json(
      { error: error.message || "Payment verification failed" },
      { status: 500 }
    );
  }
}
