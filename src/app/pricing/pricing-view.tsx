"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tilt3DCard, ScrollReveal } from "@/components/ui/motion";
import { Check } from "lucide-react";

interface PlanItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  monthlyPricePaise: number;
  yearlyPricePaise: number;
  monthlyQuotaUnits: number;
  featuresJson: string;
  popular: boolean;
}

function safeParseFeatures(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function PricingView({
  plans,
  isLoggedIn,
  currentSubscription,
}: {
  plans: PlanItem[];
  isLoggedIn: boolean;
  currentSubscription?: { planId: string } | null;
}) {
  const router = useRouter();
  const [interval, setInterval] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const planFeatures = new Map<string, string[]>(
    plans.map((plan) => [plan.id, safeParseFeatures(plan.featuresJson)])
  );
  const comparisonFeatures = Array.from(
    new Set(
      Array.from(planFeatures.values()).flat().filter(
        (feature) => !feature.includes("AI usage units per calendar month")
      )
    )
  );

  const handleSelectPlan = (plan: PlanItem) => {
    if (!isLoggedIn) {
      const target = `/payment?planId=${encodeURIComponent(plan.id)}&interval=${encodeURIComponent(interval)}`;
      router.push(`/auth/signin?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (plan.slug === "free") {
      router.push("/dashboard/ai-plan");
      return;
    }
    router.push(`/payment?planId=${encodeURIComponent(plan.id)}&interval=${encodeURIComponent(interval)}`);
  };

  return (
    <div className="space-y-16">
      {/* Interval Toggle */}
      <ScrollReveal>
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="glass-panel p-1.5 rounded-2xl inline-flex items-center shadow-xl max-w-full">
            <button
              type="button"
              onClick={() => setInterval("MONTHLY")}
              className={`px-4 sm:px-5 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${
                interval === "MONTHLY"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/35"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setInterval("YEARLY")}
              className={`px-4 sm:px-5 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center space-x-1.5 ${
                interval === "YEARLY"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/35"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span>Annual Billing</span>
            </button>
          </div>
          <p className="text-xs text-slate-400 text-center">
            Paid plans renew automatically at the displayed interval until canceled.
          </p>
        </div>
      </ScrollReveal>

      {/* Plans Grid with 3D Tilt */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch ${
          plans.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
        }`}
      >
        {plans.map((plan, idx) => {
          const pricePaise =
            interval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
          const isCurrent =
            currentSubscription?.planId === plan.id ||
            (isLoggedIn && !currentSubscription && plan.slug === "free");
          const features = planFeatures.get(plan.id) || [];

          return (
            <ScrollReveal key={plan.id} delay={idx * 80} direction="cinema" className="h-full">
              <Tilt3DCard className="h-full rounded-2xl" intensity={6}>
                <Card
                  className={`h-full flex flex-col relative transition-all duration-200 glass-card ${
                    plan.popular
                      ? "border-2 border-indigo-500 shadow-2xl shadow-indigo-500/20 border-scan"
                      : "hover:border-slate-700"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30">
                      <Badge variant="brand" className="px-3 py-1 uppercase text-[10px] font-bold badge-shine">
                        Most Popular
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="pt-6">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <CardDescription className="min-h-[40px] text-xs">
                      {plan.description}
                    </CardDescription>

                    <div className="mt-4 pt-4 border-t border-slate-800">
                      <div key={interval} className="flex items-baseline space-x-1 price-reveal">
                        <span className="text-3xl font-extrabold font-display text-white">
                          {formatPaise(pricePaise)}
                        </span>
                        <span className="text-xs text-slate-400">
                          /{interval === "YEARLY" ? "year" : "mo"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 font-mono">
                        {plan.monthlyQuotaUnits.toLocaleString()} AI units/month
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="mt-2 space-y-3 flex-1 text-xs">
                    {features.map((feat, i) => (
                      <div key={i} className="flex items-start space-x-2 text-slate-300">
                        <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </CardContent>

                  <CardFooter className="pt-4 mt-auto border-t border-slate-800">
                    {isCurrent ? (
                      <Button variant="secondary" className="w-full" disabled>
                        Current Active Plan
                      </Button>
                    ) : (
                      <Button
                        variant={plan.popular ? "primary" : "outline"}
                        className={`w-full ${plan.popular ? "btn-primary-glow btn-shimmer" : ""}`}
                        onClick={() => handleSelectPlan(plan)}
                      >
                        {plan.slug === "free" ? "Get Started" : `Choose ${plan.name}`}
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </Tilt3DCard>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Catalog-driven feature comparison */}
      <ScrollReveal direction="cinema">
        <div className="glass-panel rounded-2xl p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-bold font-display text-white">Plan Feature Comparison</h3>
            <span className="text-[11px] text-slate-400 sm:hidden">Swipe horizontally to compare →</span>
          </div>
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full min-w-[540px] text-left text-sm text-slate-300">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-800 bg-slate-950/60">
                <tr>
                  <th className="py-3 px-4">Feature</th>
                  {plans.map((plan) => (
                    <th key={plan.id} className="py-3 px-4">{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">AI usage units / month</td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-4">
                      {plan.monthlyQuotaUnits.toLocaleString()}
                    </td>
                  ))}
                </tr>
                {comparisonFeatures.map((feature) => (
                  <tr key={feature} className="hover:bg-slate-800/25 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-white">{feature}</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="py-3.5 px-4">
                        {planFeatures.get(plan.id)?.includes(feature) ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>

      {/* Subscription Disclosures */}
      <ScrollReveal>
        <div className="glass-card rounded-2xl p-6 text-xs text-slate-400 space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 font-display">
            Recurring Billing &amp; Cancellation Disclosures
          </h4>
          <p>
            • <strong>Renewal Frequency:</strong> Paid plans renew automatically at the selected interval ({interval === "YEARLY" ? "annually" : "monthly"}) until canceled.
          </p>
          <p>
            • <strong>Cancellation Terms:</strong> Request cancellation from your learner dashboard. After the provider confirms the request, no later renewal should be charged; paid access remains through the current billing period.
          </p>
          <p>
            • <strong>Refunds:</strong> Canceling a subscription does not itself issue a refund. See the <Link href="/legal/refund-policy" className="text-indigo-400 hover:underline">Refund Policy</Link>; its terms must be finalized before launch.
          </p>
          <p>Recurring payment availability depends on the merchant account and the countries and payment methods supported by Razorpay.</p>
        </div>
      </ScrollReveal>
    </div>
  );
}
