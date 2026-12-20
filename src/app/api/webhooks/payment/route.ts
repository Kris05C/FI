import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import { fulfilCompletedOrder, revokeRefundedOrderAccess } from "@/lib/payments/fulfilment";
import { cancelRazorpaySubscription } from "@/lib/payments/razorpay-subscriptions";

function dateFromUnixSeconds(value: unknown): Date | null {
  return typeof value === "number" && Number.isFinite(value)
    ? new Date(value * 1000)
    : null;
}

function getSubscriptionPeriodEnd(start: Date, interval: string): Date {
  const end = new Date(start);
  if (interval === "YEARLY") {
    end.setUTCFullYear(end.getUTCFullYear() + 1);
  } else {
    end.setUTCMonth(end.getUTCMonth() + 1);
  }
  return end;
}

async function processSubscriptionEvent(event: any) {
  const entity = event.payload?.subscription?.entity;
  const providerSubscriptionId = entity?.id;
  const localSubscriptionId = entity?.notes?.fi_subscription_id;
  if (typeof providerSubscriptionId !== "string") {
    throw new Error("Subscription webhook is missing its provider subscription ID.");
  }

  const subscription = await prisma.subscription.findFirst({
    where: {
      OR: [
        { providerSubId: providerSubscriptionId },
        ...(typeof localSubscriptionId === "string" ? [{ id: localSubscriptionId }] : []),
      ],
    },
    include: { plan: true },
  });
  if (!subscription) {
    throw new Error(`Unknown Razorpay subscription: ${providerSubscriptionId}`);
  }

  const eventType = event.event as string;
  if (eventType === "subscription.authenticated") {
    await prisma.subscription.updateMany({
      where: { id: subscription.id, status: "CREATED" },
      data: { providerSubId: providerSubscriptionId, status: "AUTHENTICATED" },
    });
    return;
  }

  if (eventType === "subscription.pending" ||
      eventType === "subscription.halted" ||
      eventType === "subscription.paused") {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { providerSubId: providerSubscriptionId, status: "PAST_DUE" },
    });
    return;
  }

  if (eventType === "subscription.cancelled") {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        providerSubId: providerSubscriptionId,
        status: "CANCELED",
        canceledAt: new Date(),
        checkoutLockUserId: null,
      },
    });
    return;
  }

  if (eventType === "subscription.completed") {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        providerSubId: providerSubscriptionId,
        status: "COMPLETED",
        canceledAt: new Date(),
        checkoutLockUserId: null,
      },
    });
    return;
  }

  if (eventType === "subscription.resumed") {
    const periodEnd =
      dateFromUnixSeconds(entity.current_end) || subscription.currentPeriodEnd;
    if (periodEnd.getTime() > Date.now()) {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          providerSubId: providerSubscriptionId,
          status: "ACTIVE",
          currentPeriodEnd: periodEnd,
        },
      });
    }
    return;
  }

  if (eventType !== "subscription.charged") {
    return;
  }

  const payment = event.payload?.payment?.entity;
  const providerPaymentId = payment?.id;
  const amountPaise = payment?.amount;
  const expectedAmount =
    subscription.interval === "YEARLY"
      ? subscription.plan.yearlyPricePaise
      : subscription.plan.monthlyPricePaise;
  if (
    typeof providerPaymentId !== "string" ||
    typeof amountPaise !== "number" ||
    amountPaise !== expectedAmount ||
    payment.currency !== "INR"
  ) {
    throw new Error(
      `Razorpay subscription charge did not match the configured plan (${providerSubscriptionId}).`
    );
  }

  const periodStart =
    dateFromUnixSeconds(entity.current_start) ||
    dateFromUnixSeconds(payment.created_at) ||
    new Date();
  const periodEnd =
    dateFromUnixSeconds(entity.current_end) ||
    getSubscriptionPeriodEnd(periodStart, subscription.interval);
  const priorActiveSubs = await prisma.subscription.findMany({
    where: {
      userId: subscription.userId,
      status: "ACTIVE",
      id: { not: subscription.id },
    },
    select: { id: true, providerSubId: true },
  });
  for (const oldSub of priorActiveSubs) {
    if (oldSub.providerSubId) {
      await cancelRazorpaySubscription(oldSub.providerSubId).catch((err) =>
        console.error("[Webhook] Failed to cancel prior Razorpay subscription:", err)
      );
    }
  }
  await prisma.subscription.updateMany({
    where: {
      userId: subscription.userId,
      status: "ACTIVE",
      id: { not: subscription.id },
    },
    data: { status: "CANCELED", canceledAt: new Date(), checkoutLockUserId: null },
  });
  await prisma.subscription.update({
    where: { id: subscription.id },
    data: {
      providerSubId: providerSubscriptionId,
      status: "ACTIVE",
      checkoutLockUserId: null,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
    },
  });

  const publicOrderId = `SUB-${providerPaymentId.replace(/[^A-Za-z0-9_-]/g, "")}`;
  const taxAmountPaise = Math.round((amountPaise * 18) / 118);
  const paymentMethod =
    typeof payment.method === "string" ? payment.method.toUpperCase() : "UNKNOWN";
  const lastFour = payment.card?.last4;
  const maskedReference =
    paymentMethod === "CARD" && typeof lastFour === "string"
      ? `•••• ${lastFour}`
      : paymentMethod;

  await prisma.$transaction(async (tx) => {
    if (await tx.order.findUnique({ where: { publicOrderId } })) {
      return;
    }

    await tx.order.create({
      data: {
        publicOrderId,
        userId: subscription.userId,
        itemType: "PLAN_SUBSCRIPTION",
        currency: "INR",
        grossAmountPaise: amountPaise,
        taxAmountPaise,
        netAmountPaise: amountPaise - taxAmountPaise,
        status: "COMPLETED",
        billingInterval: subscription.interval,
        items: {
          create: {
            title: `${subscription.plan.name} (${subscription.interval === "YEARLY" ? "Annual" : "Monthly"})`,
            planId: subscription.planId,
            pricePaise: amountPaise,
          },
        },
        payments: {
          create: {
            provider: "RAZORPAY",
            providerPaymentId,
            providerSubscriptionId,
            paymentMethod,
            maskedReference,
            status: "SUCCESS",
            signatureVerified: true,
            capturedAt: dateFromUnixSeconds(payment.created_at) || new Date(),
          },
        },
      },
    });

    await tx.notification.create({
      data: {
        userId: subscription.userId,
        title: "Subscription payment confirmed",
        message: `Your ${subscription.plan.name} subscription payment was confirmed.`,
        type: "PURCHASE",
        linkUrl: "/dashboard/ai-plan",
      },
    });
  });
}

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

    let event: any;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Malformed webhook JSON" }, { status: 400 });
    }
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

    if (eventType.startsWith("subscription.")) {
      await processSubscriptionEvent(event);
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

          if (
            !["COMPLETED", "REFUNDED", "PARTIALLY_REFUNDED"].includes(payment.order.status)
          ) {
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
        if (tx && tx.status !== "COMPLETED") {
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
          if (isFull) {
            await revokeRefundedOrderAccess(reqRec.orderId);
          }
          await prisma.notification.create({
            data: {
              userId: reqRec.userId,
              title: "Refund Completed",
              message: `Your refund ${reqRec.publicRefundId} for ${reqRec.order.publicOrderId} has been settled by the payment provider.`,
              type: "REFUND_UPDATE",
              linkUrl: "/dashboard/refunds",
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
