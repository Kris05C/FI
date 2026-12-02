import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import { fulfilCompletedOrder } from "@/lib/payments/fulfilment";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!signature || !webhookSecret || webhookSecret.includes("placeholder")) {
      return NextResponse.json(
        { error: "Webhook authentication is not configured" },
        { status: 503 }
      );
    }

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");
    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const eventId = event.id;
    const eventType = event.event;

    if (!eventId || !eventType) {
      return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
    }

    // 1. Idempotency Check
    const existing = await prisma.webhookEvent.findUnique({
      where: { eventId },
    });

    if (existing && existing.processed) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    // Handle payment.captured
    if (eventType === "payment.captured") {
      const entity = event.payload?.payment?.entity;
      const orderId = entity?.order_id;
      const providerPaymentId = entity?.id;
      const capturedAmount = entity?.amount;
      const capturedCurrency = entity?.currency;

      if (orderId) {
        const payment = await prisma.payment.findFirst({
          where: {
            OR: [
              { providerOrderId: orderId },
              { providerPaymentId: orderId },
            ],
          },
          include: { order: true },
        });

        if (payment) {
          // Validate amount and currency match stored order at paise precision
          if (
            typeof capturedAmount === "number" &&
            (capturedAmount !== payment.order.grossAmountPaise ||
              (capturedCurrency && capturedCurrency !== payment.order.currency))
          ) {
            await prisma.payment.update({
              where: { id: payment.id },
              data: { status: "FAILED" },
            });
            await prisma.order.update({
              where: { id: payment.orderId },
              data: { status: "FAILED" },
            });
            return NextResponse.json(
              { error: "Amount or currency mismatch" },
              { status: 400 }
            );
          }

          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              providerOrderId: orderId,
              providerPaymentId: providerPaymentId || payment.providerPaymentId,
              status: "SUCCESS",
              signatureVerified: true,
              capturedAt: new Date(),
            },
          });

          if (payment.order.status !== "COMPLETED") {
            await prisma.order.update({
              where: { id: payment.orderId },
              data: { status: "COMPLETED" },
            });
            await fulfilCompletedOrder(payment.orderId);
          }
        }
      }
    }

    // Handle payment.failed
    if (eventType === "payment.failed") {
      const orderId = event.payload?.payment?.entity?.order_id;
      if (orderId) {
        const payment = await prisma.payment.findFirst({
          where: { providerOrderId: orderId },
          include: { order: true },
        });
        if (payment && payment.order.status === "PENDING") {
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: "FAILED" },
          });
          await prisma.order.update({
            where: { id: payment.orderId },
            data: { status: "FAILED" },
          });
        }
      }
    }

    // Handle refund.processed
    if (eventType === "refund.processed") {
      const refundEntity = event.payload?.refund?.entity;
      const refundId = refundEntity?.id;
      if (refundId) {
        const tx = await prisma.refundTransaction.findFirst({
          where: { providerRefundId: refundId },
          include: { refundRequest: { include: { order: true } } },
        });
        if (tx) {
          await prisma.refundTransaction.update({
            where: { id: tx.id },
            data: { status: "COMPLETED" },
          });
          const reqRec = tx.refundRequest;
          const totalRefunded = Math.min(
            reqRec.order.grossAmountPaise,
            reqRec.order.refundedAmountPaise + tx.amountPaise
          );
          const isFull = totalRefunded >= reqRec.order.grossAmountPaise;
          await prisma.refundRequest.update({
            where: { id: reqRec.id },
            data: {
              status: isFull ? "refunded" : "partially_refunded",
              completedAt: new Date(),
            },
          });
          await prisma.order.update({
            where: { id: reqRec.orderId },
            data: {
              status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
              refundedAmountPaise: totalRefunded,
            },
          });
        }
      }
    }

    // Record Event as processed
    await prisma.webhookEvent.upsert({
      where: { eventId },
      update: { processed: true },
      create: {
        provider: "RAZORPAY",
        eventId,
        eventType,
        processed: true,
      },
    });

    return NextResponse.json({ success: true, processedEventId: eventId });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handling failed" }, { status: 500 });
  }
}
