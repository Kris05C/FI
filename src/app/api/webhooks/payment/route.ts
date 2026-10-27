import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const event = JSON.parse(rawBody);

    const eventId = event.id || `evt_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const eventType = event.event || "payment.captured";

    // 1. Idempotency Check
    const existing = await prisma.webhookEvent.findUnique({
      where: { eventId },
    });

    if (existing && existing.processed) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    // Record Event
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

    // Handle payment.captured
    if (eventType === "payment.captured") {
      const orderId = event.payload?.payment?.entity?.order_id;
      if (orderId) {
        await prisma.order.updateMany({
          where: { publicOrderId: orderId },
          data: { status: "COMPLETED" },
        });
      }
    }

    // Handle refund.processed
    if (eventType === "refund.processed") {
      const refundId = event.payload?.refund?.entity?.id;
      if (refundId) {
        await prisma.refundTransaction.updateMany({
          where: { providerRefundId: refundId },
          data: { status: "COMPLETED" },
        });
      }
    }

    return NextResponse.json({ success: true, processedEventId: eventId });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handling failed" }, { status: 500 });
  }
}
