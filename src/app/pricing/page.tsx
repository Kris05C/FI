import React from "react";
import type { Metadata } from "next";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { PricingView } from "./pricing-view";
import { ScrollReveal, Ambient3DCanvas } from "@/components/ui/motion";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Subscription Plans & Pricing",
  description:
    "Flexible AI subscriptions for developers and engineering teams with predictable monthly quotas and paise-precision billing.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "AI Subscription Plans & Pricing | Fi",
    description:
      "Flexible AI subscriptions for developers and engineering teams with predictable monthly quotas and paise-precision billing.",
    url: "/pricing",
  },
};

export default async function PricingPage() {
  const user = await getSessionUser();

  let plans: Awaited<ReturnType<typeof prisma.plan.findMany>> = [];
  let currentSubscription: { planId: string } | null = null;
  let plansUnavailable = false;

  if (!isPostgresUrlConfigured()) {
    plansUnavailable = true;
  } else {
    try {
      plans = await prisma.plan.findMany({
        where: { active: true },
        orderBy: { monthlyPricePaise: "asc" },
      });

      if (user) {
        const now = new Date();
        currentSubscription = await prisma.subscription.findFirst({
          where: {
            userId: user.id,
            status: "ACTIVE",
            currentPeriodStart: { lte: now },
            currentPeriodEnd: { gt: now },
          },
          select: { planId: true },
        });
      }
    } catch (err) {
      plansUnavailable = true;
      console.error("[PricingPage] Failed to load plans:", err);
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-96 pointer-events-none opacity-35">
        <Ambient3DCanvas variant="violet" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 relative z-10">
        <ScrollReveal direction="cinema">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold mb-4 badge-shine">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Transparent AI Quotas</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
              Flexible <span className="text-animate-gradient">AI Subscriptions</span> for Developers &amp; Teams
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              Access Fi&apos;s metered AI chat assistant with clear monthly usage quotas and paise-precision billing.
            </p>
          </div>
        </ScrollReveal>

        {plansUnavailable ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400 max-w-xl mx-auto">
            AI subscription plans are temporarily unavailable while connecting to the database. Please try again shortly.
          </div>
        ) : (
          <PricingView
            plans={plans}
            isLoggedIn={Boolean(user)}
            currentSubscription={currentSubscription}
          />
        )}
      </div>
    </div>
  );
}
