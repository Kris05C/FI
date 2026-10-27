"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import {
  Check,
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  CreditCard,
  Smartphone,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export function PricingView({
  plans,
  isLoggedIn,
  currentSubscription,
}: {
  plans: any[];
  isLoggedIn: boolean;
  currentSubscription?: any;
}) {
  const router = useRouter();
  const [interval, setInterval] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD">("UPI");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSelectPlan = (plan: any) => {
    if (!isLoggedIn) {
      router.push("/auth/signin");
      return;
    }
    if (plan.slug === "free") {
      router.push("/dashboard");
      return;
    }
    setSelectedPlan(plan);
    setCheckoutModalOpen(true);
    setError(null);
    setSuccess(false);
  };

  const handleConfirmSubscription = async () => {
    if (!selectedPlan) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: "PLAN_SUBSCRIPTION",
          planId: selectedPlan.id,
          interval,
          paymentMethod,
          maskedReference: paymentMethod === "UPI" ? "user***@okhdfcbank" : "•••• 4242",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Subscription activation failed");
      }

      setSuccess(true);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Interval Toggle */}
      <div className="flex flex-col items-center justify-center space-y-3">
        <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl inline-flex items-center">
          <button
            onClick={() => setInterval("MONTHLY")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              interval === "MONTHLY"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setInterval("YEARLY")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-1.5 ${
              interval === "YEARLY"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>Annual Billing</span>
            <Badge variant="brand" className="text-[10px] py-0 px-1.5 ml-1">
              Save ~17%
            </Badge>
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Transparent renewal pricing • Cancel anytime online with 1-click
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const pricePaise =
            interval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
          const isCurrent = currentSubscription?.planId === plan.id;
          const features: string[] = JSON.parse(plan.featuresJson || "[]");

          return (
            <Card
              key={plan.id}
              className={`flex flex-col relative transition-all duration-200 ${
                plan.popular
                  ? "border-2 border-indigo-500 shadow-xl shadow-indigo-500/10"
                  : "hover:border-slate-700"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <Badge variant="brand" className="px-3 py-1 uppercase text-[10px] font-bold">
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
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-extrabold text-white">
                      {formatPaise(pricePaise)}
                    </span>
                    <span className="text-xs text-slate-400">
                      /{interval === "YEARLY" ? "year" : "mo"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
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

              <CardFooter className="pt-4 border-t border-slate-800">
                {isCurrent ? (
                  <Button variant="secondary" className="w-full" disabled>
                    Current Active Plan
                  </Button>
                ) : (
                  <Button
                    variant={plan.popular ? "primary" : "outline"}
                    className="w-full"
                    onClick={() => handleSelectPlan(plan)}
                  >
                    {plan.slug === "free" ? "Get Started" : `Choose ${plan.name}`}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Feature Comparison Matrix Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-6">Plan Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase text-slate-400 border-b border-slate-800 bg-slate-950/60">
              <tr>
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-4">Free Explorer</th>
                <th className="py-3 px-4">Starter AI</th>
                <th className="py-3 px-4 text-indigo-400">Pro Engineer</th>
                <th className="py-3 px-4">Team Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              <tr>
                <td className="py-3.5 px-4 font-medium text-white">Monthly AI Quota</td>
                <td className="py-3.5 px-4">100 tokens</td>
                <td className="py-3.5 px-4">1,000 tokens</td>
                <td className="py-3.5 px-4 font-semibold text-indigo-300">5,000 tokens</td>
                <td className="py-3.5 px-4">25,000 tokens</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-medium text-white">Automated Code Review</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-medium text-white">Full Repository Security Scan</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-medium text-white">Support SLA</td>
                <td className="py-3.5 px-4">Community</td>
                <td className="py-3.5 px-4">48 hours</td>
                <td className="py-3.5 px-4 font-semibold text-indigo-300">&lt; 12 hours</td>
                <td className="py-3.5 px-4 font-semibold text-emerald-300">Dedicated Slack / 1h</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-medium text-white">Centralized Team Invoicing</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4 text-slate-500">—</td>
                <td className="py-3.5 px-4"><Check className="w-4 h-4 text-emerald-400" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscription Disclosures & Cancellation Policy */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-xs text-slate-400 space-y-3">
        <h4 className="text-sm font-semibold text-slate-200">
          Recurring Billing & Cancellation Disclosures
        </h4>
        <p>
          • <strong>Renewal Frequency:</strong> Subscriptions automatically renew at the chosen interval ({interval === "YEARLY" ? "Annually" : "Monthly"}) until canceled via your Learner Dashboard.
        </p>
        <p>
          • <strong>Cancellation Terms:</strong> You can cancel your recurring subscription at any time. Cancellation immediately stops future billing; your plan access remains fully active until the current paid period ends.
        </p>
        <p>
          • <strong>Refund Policy for Subscriptions:</strong> Subject to our 48-hour subscription review policy provided less than 10% of monthly quotas have been consumed. Please consult the <a href="/legal/refund-policy" className="text-indigo-400 hover:underline">Refund Policy</a> for complete details.
        </p>
      </div>

      {/* Subscription Checkout Modal */}
      {selectedPlan && (
        <Modal
          isOpen={checkoutModalOpen}
          onClose={() => {
            if (!loading) setCheckoutModalOpen(false);
          }}
          title={success ? "Subscription Activated!" : `Subscribe to ${selectedPlan.name}`}
          description={
            success
              ? "Your AI plan quota is now active on your account."
              : "Confirm recurring billing interval and sandbox payment details."
          }
        >
          {success ? (
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Welcome to {selectedPlan.name}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Your monthly quota of {selectedPlan.monthlyQuotaUnits.toLocaleString()} AI units is ready to use.
                </p>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  setCheckoutModalOpen(false);
                  router.push("/dashboard/ai-plan");
                }}
              >
                Go to My AI Plan & Usage Meter
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center text-sm text-rose-400">
                  <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Order breakdown */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-white">{selectedPlan.name}</span>
                  <Badge variant="brand">{interval}</Badge>
                </div>
                <div className="flex justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <span>Recurring Charge</span>
                  <span>
                    {formatPaise(
                      interval === "YEARLY"
                        ? selectedPlan.yearlyPricePaise
                        : selectedPlan.monthlyPricePaise
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Included AI Quota</span>
                  <span>{selectedPlan.monthlyQuotaUnits.toLocaleString()} units / month</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("UPI")}
                    className={`p-3 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                      paymentMethod === "UPI"
                        ? "border-indigo-500 bg-indigo-500/10 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold">UPI Autopay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("CARD")}
                    className={`p-3 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                      paymentMethod === "CARD"
                        ? "border-indigo-500 bg-indigo-500/10 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold">Card Autopay</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                <strong>DEMO — NOT A REAL TRANSACTION:</strong> Test sandbox simulator enabled. No actual funds will be transferred.
              </div>

              <Button
                className="w-full"
                size="lg"
                loading={loading}
                onClick={handleConfirmSubscription}
              >
                Confirm Subscription
              </Button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
