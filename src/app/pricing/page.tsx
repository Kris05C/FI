import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { PricingView } from "./pricing-view";
import { ScrollReveal, Ambient3DCanvas } from "@/components/ui/motion";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Subscription Plans & Pricing",
  description:
    "Flexible AI subscriptions for developers and engineering teams with predictable monthly quotas and paise-precision billing.",
};

export default async function PricingPage() {
  const user = await getSessionUser();

  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: { monthlyPricePaise: "asc" },
  });

  let currentSubscription = null;
  if (user) {
    const now = new Date();
    currentSubscription = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        currentPeriodStart: { lte: now },
        currentPeriodEnd: { gt: now },
      },
      include: { plan: true },
    });
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-96 pointer-events-none opacity-35">
        <Ambient3DCanvas variant="violet" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <ScrollReveal direction="cinema">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold mb-4 badge-shine">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Transparent AI Quotas</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
              Flexible <span className="text-animate-gradient">AI Subscriptions</span> for Developers &amp; Teams
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              Unlock smart code companions, automated security scans, and dedicated tutoring agents with predictable monthly quotas and transparent paise-level billing.
            </p>
          </div>
        </ScrollReveal>

        <PricingView
          plans={plans}
          isLoggedIn={Boolean(user)}
          currentSubscription={currentSubscription}
        />
      </div>
    </div>
  );
}
