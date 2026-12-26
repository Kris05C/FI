import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter } from "@/lib/payments/adapter";
import { fulfilCompletedOrder } from "@/lib/payments/fulfilment";
import { maskCard, maskUpi } from "@/lib/formatters";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";

export async function POST(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const rl = checkRateLimit(`pay-verify:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const parsed = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    const providerOrderId = parsed.razorpay_order_id || parsed.providerOrderId;
    const providerPaymentId = parsed.razorpay_payment_id || parsed.providerPaymentId;
    const signature = parsed.razorpay_signature || parsed.signature;
    const paymentMethod = parsed.paymentMethod;
    const rawReference = typeof parsed.referenceHint === "string" ? parsed.referenceHint : undefined;

    if (
      typeof providerOrderId !== "string" ||
      typeof providerPaymentId !== "string" ||
      typeof signature !== "string" ||
      !providerOrderId ||
      !providerPaymentId ||
      !signature
    ) {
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

    // Guard against replaying verification on refunded orders
    if (["REFUNDED", "PARTIALLY_REFUNDED"].includes(payment.order.status)) {
      return NextResponse.json(
        { error: "This order has already been refunded and cannot be re-verified" },
        { status: 409 }
      );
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

    const cleanHint = rawReference?.trim() || "";
    const maskedReference =
      resolvedMethod === "CARD"
        ? cleanHint
          ? maskCard(cleanHint)
          : "Card (Verified)"
        : cleanHint
        ? maskUpi(cleanHint)
        : "UPI (Verified)";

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

    const transitioned = await prisma.order.updateMany({
      where: {
        id: payment.orderId,
        status: { notIn: ["COMPLETED", "REFUNDED", "PARTIALLY_REFUNDED"] },
      },
      data: { status: "COMPLETED" },
    });

    if (transitioned.count > 0) {
      await fulfilCompletedOrder(payment.orderId);
    }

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
