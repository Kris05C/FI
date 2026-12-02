import { prisma } from "@/lib/db/prisma";

export async function fulfilCompletedOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, user: true },
  });
  if (!order) return;

  for (const item of order.items) {
    if (item.courseId) {
      const existing = await prisma.enrolment.findUnique({
        where: {
          userId_courseId: {
            userId: order.userId,
            courseId: item.courseId,
          },
        },
      });
      if (!existing) {
        await prisma.enrolment.create({
          data: {
            userId: order.userId,
            courseId: item.courseId,
            progressRate: 0,
          },
        });
        await prisma.notification.create({
          data: {
            userId: order.userId,
            title: "Course enrolment confirmed",
            message: `You now have access to ${item.title}.`,
            type: "PURCHASE",
            linkUrl: `/dashboard/learning/${item.courseId}`,
          },
        });
      }
    }

    if (item.planId) {
      const interval = order.billingInterval === "YEARLY" ? "YEARLY" : "MONTHLY";
      const existingSamePlan = await prisma.subscription.findFirst({
        where: {
          userId: order.userId,
          planId: item.planId,
          status: "ACTIVE",
        },
      });
      if (!existingSamePlan) {
        // Supersede any prior active plan subscription when upgrading/switching
        await prisma.subscription.updateMany({
          where: { userId: order.userId, status: "ACTIVE" },
          data: { status: "CANCELED", canceledAt: new Date() },
        });

        const periodDays = interval === "YEARLY" ? 365 : 30;
        await prisma.subscription.create({
          data: {
            userId: order.userId,
            planId: item.planId,
            interval,
            status: "ACTIVE",
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000),
          },
        });
        await prisma.notification.create({
          data: {
            userId: order.userId,
            title: "Subscription activated",
            message: `Your ${item.title} subscription is active.`,
            type: "PURCHASE",
            linkUrl: "/dashboard/ai-plan",
          },
        });
      }
    }
  }
}
