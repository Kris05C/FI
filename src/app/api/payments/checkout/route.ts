import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter } from "@/lib/payments/adapter";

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
      maskedReference = "user***@okaxis",
    } = await req.json();

    if (!itemType || (itemType !== "COURSE" && itemType !== "PLAN_SUBSCRIPTION")) {
      return NextResponse.json({ error: "Invalid item type" }, { status: 400 });
    }

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const publicOrderId = `ORD-${new Date().getFullYear()}-${randomSuffix}`;
    let grossAmountPaise = 0;
    let itemTitle = "";

    // 1. Resolve Item & Pricing
    if (itemType === "COURSE") {
      if (!courseId) {
        return NextResponse.json({ error: "courseId is required" }, { status: 400 });
      }
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        return NextResponse.json({ error: "Course not found" }, { status: 404 });
      }
      grossAmountPaise = course.pricePaise;
      itemTitle = course.title;
    } else {
      if (!planId) {
        return NextResponse.json({ error: "planId is required" }, { status: 400 });
      }
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (!plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }
      grossAmountPaise =
        interval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
      itemTitle = `${plan.name} (${interval === "YEARLY" ? "Annual" : "Monthly"})`;
    }

    // 2. Financial Calculations (18% GST portion)
    const taxAmountPaise = Math.round((grossAmountPaise * 18) / 118);
    const netAmountPaise = grossAmountPaise - taxAmountPaise;

    // 3. Process via Payment Adapter
    const adapter = getPaymentAdapter();
    const orderResult = await adapter.createOrder({
      orderId: publicOrderId,
      amountPaise: grossAmountPaise,
      currency: "INR",
      receipt: publicOrderId,
    });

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
        status: "COMPLETED",
        isDemo: true, // DEMO — NOT A REAL TRANSACTION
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
              providerPaymentId: `pay_${publicOrderId}_${Date.now()}`,
              paymentMethod,
              maskedReference,
              status: "SUCCESS",
              signatureVerified: true,
            },
          ],
        },
      },
      include: {
        items: true,
        payments: true,
      },
    });

    // 5. Fulfill Enrolment or Subscription
    if (itemType === "COURSE") {
      await prisma.enrolment.upsert({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          courseId,
          progressRate: 0,
        },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Course Enrolment Confirmed",
          message: `You are successfully enrolled in ${itemTitle}. Happy learning!`,
          type: "PURCHASE",
          linkUrl: `/dashboard/learning/${courseId}`,
        },
      });
    } else {
      const periodDays = interval === "YEARLY" ? 365 : 30;
      await prisma.subscription.create({
        data: {
          userId: user.id,
          planId,
          interval,
          status: "ACTIVE",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false,
          providerSubId: `sub_${publicOrderId}`,
        },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "AI Subscription Activated",
          message: `Your ${itemTitle} subscription is active. Check your quota meter in the dashboard.`,
          type: "PURCHASE",
          linkUrl: "/dashboard/ai-plan",
        },
      });
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        publicOrderId: order.publicOrderId,
        grossAmountPaise: order.grossAmountPaise,
        status: order.status,
      },
    });
  } catch (error: any) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to process payment checkout" },
      { status: 500 }
    );
  }
}
