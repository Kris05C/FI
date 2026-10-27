import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { AIPlanView } from "./ai-plan-view";

export const dynamic = "force-dynamic";

export default async function DashboardAIPlanPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const subscription = await prisma.subscription.findFirst({
    where: { userId: user.id, status: "ACTIVE" },
    include: {
      plan: true,
      usageRecords: true,
    },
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
