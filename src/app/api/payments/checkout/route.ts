import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter, DemoSandboxPaymentAdapter } from "@/lib/payments/adapter";
import {
  createRazorpaySubscription,
  SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS,
  validateRazorpayPlan,
} from "@/lib/payments/razorpay-subscriptions";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to checkout" },
        { status: 401 }
      );
    }

    const {
      itemType,
      courseId,
      planId,
      interval = "MONTHLY",
      paymentMethod = "UPI",
    } = await req.json();

    if (!itemType || (itemType !== "COURSE" && itemType !== "PLAN_SUBSCRIPTION")) {
      return NextResponse.json({ error: "Invalid item type" }, { status: 400 });
    }

    const safeMethod = paymentMethod === "CARD" ? "CARD" : "UPI";
    const safeInterval = interval === "YEARLY" ? "YEARLY" : "MONTHLY";

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const publicOrderId = `ORD-${new Date().getFullYear()}-${randomSuffix}`;
    let grossAmountPaise = 0;
    let itemTitle = "";
    let resolvedPlan: Awaited<ReturnType<typeof prisma.plan.findUnique>> = null;

    // 1. Resolve Item & Pricing on Server (never trust client prices)
    if (itemType === "COURSE") {
      if (!courseId) {
        return NextResponse.json({ error: "courseId is required" }, { status: 400 });
      }
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course || !course.published) {
        return NextResponse.json({ error: "Course not found" }, { status: 404 });
      }

      const existingEnrolment = await prisma.enrolment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
      });
      if (existingEnrolment) {
        return NextResponse.json(
          { error: "You are already enrolled in this course" },
          { status: 409 }
        );
      }

      grossAmountPaise = course.pricePaise;
      itemTitle = course.title;
    } else {
      if (!planId) {
        return NextResponse.json({ error: "planId is required" }, { status: 400 });
      }
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (!plan || !plan.active) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }
      resolvedPlan = plan;
      grossAmountPaise =
        safeInterval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
      itemTitle = `${plan.name} (${safeInterval === "YEARLY" ? "Annual" : "Monthly"})`;
    }

    // 2. Financial Calculations (18% GST portion in integer paise)
    const taxAmountPaise = Math.round((grossAmountPaise * 18) / 118);
    const netAmountPaise = grossAmountPaise - taxAmountPaise;

    // 3. Process via Modular Payment Adapter
    const adapter = getPaymentAdapter();
    if (itemType === "PLAN_SUBSCRIPTION" && adapter.name === "RAZORPAY") {
      if (!resolvedPlan || grossAmountPaise <= 0) {
        return NextResponse.json(
          { error: "A paid plan is required for recurring billing" },
          { status: 400 }
        );
      }

      const providerPlanId =
        safeInterval === "YEARLY"
          ? resolvedPlan.razorpayYearlyPlanId
          : resolvedPlan.razorpayMonthlyPlanId;
      if (!providerPlanId) {
        return NextResponse.json(
          { error: "Recurring billing is not configured for this plan yet" },
          { status: 503 }
        );
      }

      const existingSubscriptions = await prisma.subscription.findMany({
        where: {
          userId: user.id,
          status: { in: ["CREATED", "AUTHENTICATED", "PAST_DUE", "ACTIVE"] },
        },
        include: {
          plan: {
            select: { id: true, name: true, monthlyPricePaise: true, yearlyPricePaise: true },
          },
        },
      });
      const now = Date.now();
      const expiredCheckoutIds = existingSubscriptions
        .filter(
          (subscription) =>
            subscription.status === "CREATED" &&
            subscription.createdAt.getTime() <=
              now - (SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS + 300) * 1000
        )
        .map((subscription) => subscription.id);
      if (expiredCheckoutIds.length) {
        await prisma.subscription.updateMany({
          where: { id: { in: expiredCheckoutIds }, status: "CREATED" },
          data: { status: "FAILED", checkoutLockUserId: null },
        });
      }

      const existingSubscription = existingSubscriptions.find(
        (subscription) =>
          !expiredCheckoutIds.includes(subscription.id) &&
          (subscription.status !== "ACTIVE" ||
            subscription.currentPeriodEnd.getTime() > now) &&
          (subscription.plan.monthlyPricePaise > 0 ||
            subscription.plan.yearlyPricePaise > 0)
      );
      if (existingSubscription) {
        if (
          existingSubscription.status === "CREATED" &&
          existingSubscription.planId === resolvedPlan.id &&
          existingSubscription.interval === safeInterval &&
          existingSubscription.providerSubId
        ) {
          return NextResponse.json({
            success: true,
            subscriptionCheckout: {
              provider: "RAZORPAY",
              subscriptionId: existingSubscription.providerSubId,
              keyId: process.env.RAZORPAY_KEY_ID,
              currency: "INR",
              name: "Fi",
              description: `${existingSubscription.plan.name} (${safeInterval === "YEARLY" ? "Annual" : "Monthly"})`,
              email: user.email,
            },
            subscription: {
              id: existingSubscription.id,
              status: existingSubscription.status,
            },
          });
        }
        return NextResponse.json(
          { error: "You already have a subscription that must be managed first" },
          { status: 409 }
        );
      }

      let localSubscription;
      try {
        localSubscription = await prisma.subscription.create({
          data: {
            userId: user.id,
            planId: resolvedPlan.id,
            interval: safeInterval,
            status: "CREATED",
            checkoutLockUserId: user.id,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(),
          },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          return NextResponse.json(
            { error: "A subscription checkout is already being created" },
            { status: 409 }
          );
        }
        throw error;
      }

      try {
        await validateRazorpayPlan({
          planId: providerPlanId,
          interval: safeInterval,
          amountPaise: grossAmountPaise,
        });
        const { subscription, keyId } = await createRazorpaySubscription({
          planId: providerPlanId,
          interval: safeInterval,
          localSubscriptionId: localSubscription.id,
        });
        await prisma.subscription.update({
          where: { id: localSubscription.id },
          data: { providerSubId: subscription.id },
        });

        return NextResponse.json({
          success: true,
          subscriptionCheckout: {
            provider: "RAZORPAY",
            subscriptionId: subscription.id,
            keyId,
            currency: "INR",
            name: "Fi",
            description: itemTitle,
            email: user.email,
          },
          subscription: {
            id: localSubscription.id,
            status: "CREATED",
          },
        });
      } catch (error) {
        await prisma.subscription.update({
          where: { id: localSubscription.id },
          data: { status: "FAILED", checkoutLockUserId: null },
        });
        throw error;
      }
    }

    const orderResult = await adapter.createOrder({
      orderId: publicOrderId,
      amountPaise: grossAmountPaise,
      currency: "INR",
      receipt: publicOrderId,
    });

    const isSandboxDemo = adapter.name === "DEMO_SANDBOX";
    let sandboxDemoCredentials: {
      demoPaymentId: string;
      demoSignature: string;
    } | null = null;

    if (adapter instanceof DemoSandboxPaymentAdapter) {
      const demoPaymentId = `demo_pay_${publicOrderId}_${Date.now()}`;
      const demoSignature = adapter.signDemoPayment(
        orderResult.providerOrderId,
        demoPaymentId
      );
      sandboxDemoCredentials = { demoPaymentId, demoSignature };
    }

    // 4. Save Order and Payment Record
    const order = await prisma.order.create({
      data: {
        publicOrderId,
        userId: user.id,
        itemType,
        currency: "INR",
        grossAmountPaise,
        taxAmountPaise,
        netAmountPaise,
        status: "PENDING",
        billingInterval: itemType === "PLAN_SUBSCRIPTION" ? safeInterval : null,
        isDemo: orderResult.sandbox,
        items: {
          create: [
            {
              title: itemTitle,
              courseId: itemType === "COURSE" ? courseId : null,
              planId: itemType === "PLAN_SUBSCRIPTION" ? planId : null,
              pricePaise: grossAmountPaise,
            },
          ],
        },
        payments: {
          create: [
            {
              provider: adapter.name,
              providerOrderId: orderResult.providerOrderId,
              paymentMethod: safeMethod,
              maskedReference: "Pending verification",
              status: "PENDING",
              signatureVerified: false,
            },
          ],
        },
      },
      include: {
        items: true,
        payments: true,
      },
    });

    return NextResponse.json({
      success: true,
      sandbox: isSandboxDemo,
      checkout: {
        provider: adapter.name,
        providerOrderId: orderResult.providerOrderId,
        keyId: orderResult.keyId,
        amountPaise: orderResult.amountPaise,
        currency: orderResult.currency,
        name: "Fi",
        description: itemTitle,
        email: user.email,
        sandboxCredentials: sandboxDemoCredentials,
      },
      order: {
        id: order.id,
        publicOrderId: order.publicOrderId,
        grossAmountPaise: order.grossAmountPaise,
        status: order.status,
        isDemo: order.isDemo,
      },
    });
  } catch (error: any) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process payment checkout" },
      { status: 500 }
    );
  }
}
