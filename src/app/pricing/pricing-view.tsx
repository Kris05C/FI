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

  const handleSelectPlan = (plan: PlanItem) => {
    if (!isLoggedIn) {
      router.push(`/auth/signin?redirect=/payment?planId=${plan.id}&interval=${interval}`);
      return;
    }
    if (plan.slug === "free") {
      router.push("/dashboard");
      return;
    }
    router.push(`/payment?planId=${plan.id}&interval=${interval}`);
  };

  return (
    <div className="space-y-16">
      {/* Interval Toggle */}
      <ScrollReveal>
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="glass-panel p-1.5 rounded-2xl inline-flex items-center shadow-xl">
            <button
              type="button"
              onClick={() => setInterval("MONTHLY")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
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
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center space-x-1.5 ${
                interval === "YEARLY"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/35"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span>Annual Billing</span>
              <Badge variant="brand" className="text-[10px] py-0 px-1.5 ml-1 badge-shine">
                Save ~17%
              </Badge>
            </button>
          </div>
          <p className="text-xs text-slate-400 text-center">
            Transparent renewal pricing • Cancel anytime online with 1-click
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
          const isCurrent = currentSubscription?.planId === plan.id;
          const features: string[] = JSON.parse(plan.featuresJson || "[]");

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

      {/* Feature Comparison Matrix Table */}
      <ScrollReveal direction="cinema">
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <h3 className="text-xl font-bold font-display text-white mb-6">Plan Feature Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-800 bg-slate-950/60">
                <tr>
                  <th className="py-3 px-4">Feature</th>
                  <th className="py-3 px-4">Free Explorer</th>
                  <th className="py-3 px-4">Starter AI</th>
                  <th className="py-3 px-4 text-indigo-400">Pro Engineer</th>
                  <th className="py-3 px-4 text-violet-400">Professional</th>
                  <th className="py-3 px-4">Team Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Monthly AI Quota</td>
                  <td className="py-3.5 px-4">100 tokens</td>
                  <td className="py-3.5 px-4">1,000 tokens</td>
                  <td className="py-3.5 px-4 font-semibold text-indigo-300">5,000 tokens</td>
                  <td className="py-3.5 px-4 font-semibold text-violet-300">12,000 tokens</td>
                  <td className="py-3.5 px-4">25,000 tokens</td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Automated Code Review</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Full Repository Security Scan</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Advanced Security Scan</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Support SLA</td>
                  <td className="py-3.5 px-4">Community</td>
                  <td className="py-3.5 px-4">48 hours</td>
                  <td className="py-3.5 px-4 font-semibold text-indigo-300">&lt; 12 hours</td>
                  <td className="py-3.5 px-4 font-semibold text-violet-300">&lt; 4 hours</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-300">Dedicated Slack / 1h</td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Dedicated Onboarding</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                </tr>
                <tr className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">Centralized Team Invoicing</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4 text-slate-500">—</td>
                  <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                </tr>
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
            • <strong>Renewal Frequency:</strong> Subscriptions automatically renew at the chosen interval ({interval === "YEARLY" ? "Annually" : "Monthly"}) until canceled via your Learner Dashboard.
          </p>
          <p>
            • <strong>Cancellation Terms:</strong> You can cancel your recurring subscription at any time. Cancellation immediately stops future billing; your plan access remains fully active until the current paid period ends.
          </p>
          <p>
            • <strong>Refund Policy for Subscriptions:</strong> Subject to our 48-hour subscription review policy provided less than 10% of monthly quotas have been consumed. Please consult the <Link href="/legal/refund-policy" className="text-indigo-400 hover:underline">Refund Policy</Link> for complete details.
          </p>
        </div>
      </ScrollReveal>
    </div>
  );
}
