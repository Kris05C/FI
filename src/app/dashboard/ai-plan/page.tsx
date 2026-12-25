import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { AIPlanView } from "./ai-plan-view";

export const dynamic = "force-dynamic";

export default async function DashboardAIPlanPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const now = new Date();
  const quotaPeriodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [activeSub, pendingSub] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        currentPeriodStart: { lte: now },
        currentPeriodEnd: { gt: now },
      },
      include: { plan: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: { in: ["CREATED", "AUTHENTICATED", "PAST_DUE"] },
      },
      include: { plan: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const subscription = activeSub || pendingSub;

  const [usage, recentUsage] = await Promise.all([
    prisma.usageRecord.aggregate({
      where: activeSub
        ? { subscriptionId: activeSub.id, timestamp: { gte: quotaPeriodStart } }
        : { userId: user.id, subscriptionId: null, timestamp: { gte: quotaPeriodStart } },
      _sum: { unitsConsumed: true },
    }),
    prisma.usageRecord.findMany({
      where: { userId: user.id },
      orderBy: { timestamp: "desc" },
      take: 8,
      select: {
        id: true,
        serviceName: true,
        unitsConsumed: true,
        timestamp: true,
      },
    }),
  ]);

  const unitsUsed = usage._sum.unitsConsumed ?? 0;
  const quotaLimit = activeSub ? activeSub.plan.monthlyQuotaUnits : 100;

  return (
    <AIPlanView
      subscription={subscription}
      unitsUsed={unitsUsed}
      quotaLimit={quotaLimit}
      recentUsage={recentUsage.map((r) => ({
        id: r.id,
        serviceName: r.serviceName,
        unitsConsumed: r.unitsConsumed,
        timestamp: r.timestamp.toISOString(),
      }))}
    />
  );
}
