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
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: user.id,
      OR: [
        {
          status: "ACTIVE",
          currentPeriodStart: { lte: now },
          currentPeriodEnd: { gt: now },
        },
        { status: { in: ["CREATED", "AUTHENTICATED", "PAST_DUE"] } },
      ],
    },
    include: {
      plan: true,
      usageRecords: { where: { timestamp: { gte: quotaPeriodStart } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const unitsUsed = subscription
    ? subscription.usageRecords.reduce((acc, r) => acc + r.unitsConsumed, 0)
    : 0;

  const quotaLimit = subscription ? subscription.plan.monthlyQuotaUnits : 100;

  return (
    <AIPlanView
      subscription={subscription}
      unitsUsed={unitsUsed}
      quotaLimit={quotaLimit}
    />
  );
}
