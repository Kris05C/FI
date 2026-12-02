import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentAdapter, DemoSandboxPaymentAdapter } from "@/lib/payments/adapter";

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
      grossAmountPaise =
        safeInterval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
      itemTitle = `${plan.name} (${safeInterval === "YEARLY" ? "Annual" : "Monthly"})`;
    }

    // 2. Financial Calculations (18% GST portion in integer paise)
    const taxAmountPaise = Math.round((grossAmountPaise * 18) / 118);
    const netAmountPaise = grossAmountPaise - taxAmountPaise;

    // 3. Process via Modular Payment Adapter
    const adapter = getPaymentAdapter();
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
