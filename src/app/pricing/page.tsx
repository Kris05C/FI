import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { PricingView } from "./pricing-view";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getSessionUser();

  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: { monthlyPricePaise: "asc" },
  });

  let currentSubscription = null;
  if (user) {
    currentSubscription = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
      },
      include: { plan: true },
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Flexible AI Subscriptions for Developers & Teams
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
          Unlock smart code companions, automated security scans, and dedicated tutoring agents with predictable monthly quotas and transparent paise-level billing.
        </p>
      </div>

      <PricingView
        plans={plans}
        isLoggedIn={Boolean(user)}
        currentSubscription={currentSubscription}
      />
    </div>
  );
}
