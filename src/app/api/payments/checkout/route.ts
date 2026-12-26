import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter, DemoSandboxPaymentAdapter } from "@/lib/payments/adapter";
import { fulfilCompletedOrder } from "@/lib/payments/fulfilment";
import { generatePublicId } from "@/lib/ids";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";
import {
  cancelRazorpaySubscription,
  createRazorpaySubscription,
  SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS,
  validateRazorpayPlan,
} from "@/lib/payments/razorpay-subscriptions";

export async function POST(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to checkout" },
        { status: 401 }
      );
    }

    const rl = checkRateLimit(`checkout:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const {
      itemType,
      courseId,
      planId,
      interval = "MONTHLY",
      paymentMethod = "UPI",
    } = (body && typeof body === "object" ? body : {}) as {
      itemType?: unknown;
      courseId?: unknown;
      planId?: unknown;
      interval?: unknown;
      paymentMethod?: unknown;
    };

    if (!itemType || (itemType !== "COURSE" && itemType !== "PLAN_SUBSCRIPTION")) {
      return NextResponse.json({ error: "Invalid item type" }, { status: 400 });
    }

    const safeMethod = paymentMethod === "CARD" ? "CARD" : "UPI";
    const safeInterval = interval === "YEARLY" ? "YEARLY" : "MONTHLY";

    const publicOrderId = generatePublicId("ORD");
    let grossAmountPaise = 0;
    let itemTitle = "";
    let resolvedCourseId: string | null = null;
    let resolvedPlan: Awaited<ReturnType<typeof prisma.plan.findUnique>> = null;

    // 1. Resolve Item & Pricing on Server (never trust client prices)
    if (itemType === "COURSE") {
      if (typeof courseId !== "string" || !courseId) {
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

      resolvedCourseId = course.id;
      grossAmountPaise = course.pricePaise;
      itemTitle = course.title;
    } else {
      if (typeof planId !== "string" || !planId) {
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

      if (grossAmountPaise <= 0) {
        return NextResponse.json(
          { error: "Free plans do not require paid checkout" },
          { status: 400 }
        );
      }
    }

    // Direct free course enrolment without calling payment gateway
    if (itemType === "COURSE" && grossAmountPaise === 0 && resolvedCourseId) {
      const freeOrder = await prisma.order.create({
        data: {
          publicOrderId,
          userId: user.id,
          itemType: "COURSE",
          currency: "INR",
          grossAmountPaise: 0,
          taxAmountPaise: 0,
          netAmountPaise: 0,
          status: "COMPLETED",
          isDemo: false,
          items: {
            create: [
              {
                title: itemTitle,
                courseId: resolvedCourseId,
                pricePaise: 0,
              },
            ],
          },
        },
      });
      await fulfilCompletedOrder(freeOrder.id);

      return NextResponse.json({
        success: true,
        freeEnrolment: true,
        order: {
          id: freeOrder.id,
          publicOrderId: freeOrder.publicOrderId,
          grossAmountPaise: 0,
          status: freeOrder.status,
          isDemo: false,
        },
      });
    }

    // 2. Financial Calculations (18% GST portion in integer paise)
    const taxAmountPaise = Math.round((grossAmountPaise * 18) / 118);
    const netAmountPaise = grossAmountPaise - taxAmountPaise;

    // 3. Process via Modular Payment Adapter
    const adapter = getPaymentAdapter();
    const providerPlanId =
      itemType === "PLAN_SUBSCRIPTION" && resolvedPlan
        ? safeInterval === "YEARLY"
          ? resolvedPlan.razorpayYearlyPlanId
          : resolvedPlan.razorpayMonthlyPlanId
        : null;

    if (itemType === "PLAN_SUBSCRIPTION" && adapter.name === "RAZORPAY" && providerPlanId) {
      if (!resolvedPlan || grossAmountPaise <= 0) {
        return NextResponse.json(
          { error: "A paid plan is required for recurring billing" },
          { status: 400 }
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
      const staleCreatedIds = existingSubscriptions
        .filter(
          (subscription) =>
            subscription.status === "CREATED" &&
            (subscription.createdAt.getTime() <=
              now - (SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS + 300) * 1000 ||
              subscription.planId !== resolvedPlan.id ||
              subscription.interval !== safeInterval)
        )
        .map((subscription) => subscription.id);
      if (staleCreatedIds.length) {
        for (const sub of existingSubscriptions) {
          if (staleCreatedIds.includes(sub.id) && sub.providerSubId) {
            await cancelRazorpaySubscription(sub.providerSubId).catch(() => {});
          }
        }
        await prisma.subscription.updateMany({
          where: { id: { in: staleCreatedIds }, status: "CREATED" },
          data: { status: "FAILED", checkoutLockUserId: null },
        });
      }

      const existingSubscription = existingSubscriptions.find(
        (subscription) =>
          !staleCreatedIds.includes(subscription.id) &&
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
            billingMode: "RECURRING",
            subscriptionCheckout: {
              provider: "RAZORPAY",
              subscriptionId: existingSubscription.providerSubId,
              keyId: process.env.RAZORPAY_KEY_ID,
              currency: "INR",
              name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
              description: `${existingSubscription.plan.name} (${safeInterval === "YEARLY" ? "Annual" : "Monthly"})`,
              email: user.email,
            },
            subscription: {
              id: existingSubscription.id,
              status: existingSubscription.status,
            },
          });
        }
        if (
          existingSubscription.status === "AUTHENTICATED" ||
          existingSubscription.status === "PAST_DUE" ||
          (existingSubscription.status === "ACTIVE" &&
            existingSubscription.planId === resolvedPlan.id &&
            existingSubscription.interval === safeInterval)
        ) {
          return NextResponse.json(
            { error: "You already have an active or pending subscription for this plan." },
            { status: 409 }
          );
        }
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
            name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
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

    // Prevent duplicate active subscription on the same plan & interval for fixed-term / sandbox passes
    if (itemType === "PLAN_SUBSCRIPTION" && resolvedPlan) {
      const activeSamePlan = await prisma.subscription.findFirst({
        where: {
          userId: user.id,
          planId: resolvedPlan.id,
          interval: safeInterval,
          status: "ACTIVE",
          currentPeriodEnd: { gt: new Date() },
        },
      });
      if (activeSamePlan) {
        return NextResponse.json(
          { error: "You are already subscribed to this plan and billing interval" },
          { status: 409 }
        );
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
              courseId: itemType === "COURSE" ? resolvedCourseId : null,
              planId: itemType === "PLAN_SUBSCRIPTION" ? resolvedPlan?.id ?? null : null,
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
        name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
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
