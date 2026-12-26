"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPaise, formatDate, formatDateTime } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import {
  Sparkles,
  AlertTriangle,
  Send,
  Terminal,
} from "lucide-react";

interface SubscriptionWithPlan {
  id: string;
  status: string;
  interval: string;
  currentPeriodEnd: string | Date;
  cancelAtPeriodEnd: boolean;
  plan: {
    name: string;
    monthlyPricePaise: number;
    yearlyPricePaise: number;
  };
}

interface UsageItem {
  id: string;
  serviceName: string;
  unitsConsumed: number;
  timestamp: string;
}

const AI_SERVICES = [
  { value: "AI_CHAT", label: "Engineering Chat" },
  { value: "AI_CODE_REVIEW", label: "Code Review" },
  { value: "TUTOR_CHAT", label: "Concept Tutor" },
] as const;

const STARTER_PROMPTS = [
  {
    label: "Next.js RSC Caching",
    service: "TUTOR_CHAT",
    prompt: "Explain how Next.js 15 App Router Server Components handle dynamic data vs static caching with practical examples.",
  },
  {
    label: "SQL Indexing Strategy",
    service: "AI_CHAT",
    prompt: "When should I use a composite B-tree index in PostgreSQL vs partial indexes for multi-tenant SaaS tables?",
  },
  {
    label: "Review Webhook Security",
    service: "AI_CODE_REVIEW",
    prompt: "What are the critical security checks for verifying Razorpay HMAC-SHA256 webhooks idempotently?",
  },
] as const;

export function AIPlanView({
  subscription,
  unitsUsed,
  quotaLimit,
  recentUsage = [],
}: {
  subscription: SubscriptionWithPlan | null;
  unitsUsed: number;
  quotaLimit: number;
  recentUsage?: UsageItem[];
}) {
  const router = useRouter();
  const [currentUsage, setCurrentUsage] = useState(unitsUsed);
  const [service, setService] = useState<string>("AI_CHAT");
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<
    Array<{ id: string; service: string; prompt: string; reply: string }>
  >([]);
  const [usageLogs, setUsageLogs] = useState<UsageItem[]>(recentUsage);
  const [submitting, setSubmitting] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [canceled, setCanceled] = useState(
    subscription?.cancelAtPeriodEnd || false
  );

  const plan = subscription?.plan;
  const active = subscription?.status === "ACTIVE";
  const statusLabel = canceled
    ? "Cancels at Period End"
    : subscription?.status === "PAST_DUE"
    ? "Payment Needs Attention"
    : subscription && !active
    ? "Setup Pending"
    : "Active";
  const percent = Math.min(100, Math.round((currentUsage / quotaLimit) * 100));

  const handleRunAICall = async (e: React.FormEvent) => {
    e.preventDefault();
    const submittedPrompt = prompt.trim();
    if (!submittedPrompt) return;

    setSubmitting(true);
    setChatError(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: submittedPrompt,
          service,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI call rejected");
      }

      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          service,
          prompt: submittedPrompt,
          reply: data.text,
        },
        ...prev,
      ]);
      setUsageLogs((prev) => [
        {
          id: `local-${Date.now()}`,
          serviceName: service,
          unitsConsumed: 1,
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 7),
      ]);
      setPrompt("");
      setCurrentUsage((prev) => prev + 1);
    } catch (err: unknown) {
      setChatError(err instanceof Error ? err.message : "AI call rejected");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;
    setCanceling(true);
    setCancelError(null);

    try {
      const res = await fetch("/api/subscriptions/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId: subscription.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not cancel subscription");
      }
      setCanceled(true);
      setCancelModalOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : "Could not cancel subscription");
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="space-y-8">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            My AI Plan &amp; Quota Meter
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor your server-enforced AI interaction quotas, manage recurring renewals, and run live companion sessions.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Plan Card (1 col) */}
        <ScrollReveal delay={70} direction="cinema">
          <Tilt3DCard intensity={5} className="h-full rounded-2xl">
            <Card className="lg:col-span-1 border-indigo-500/30 glass-panel h-full flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">
                      Subscription
                    </span>
                    <CardTitle className="text-xl mt-1">
                      {plan ? plan.name : "Free Explorer"}
                    </CardTitle>
                  </div>
                  <Badge variant={active && !canceled ? "success" : "warning"}>
                    {statusLabel}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 text-xs flex-1">
                <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between text-slate-400">
                    <span>Billing Interval</span>
                    <span className="font-semibold text-white">
                      {subscription ? subscription.interval : "Monthly"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Next Renewal / Period End</span>
                    <span className="font-semibold text-white">
                      {subscription && (active || subscription.status === "PAST_DUE")
                        ? formatDate(subscription.currentPeriodEnd)
                        : "Pending provider confirmation"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Recurring Amount</span>
                    <span className="font-semibold text-white font-mono">
                      {plan
                        ? formatPaise(
                            subscription?.interval === "YEARLY"
                              ? plan.yearlyPricePaise
                              : plan.monthlyPricePaise
                          )
                        : "₹0"}
                    </span>
                  </div>
                </div>

                {/* Quota Meter */}
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-300">Monthly Usage</span>
                    <span className="text-indigo-400 font-mono">
                      {currentUsage} / {quotaLimit} ({percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 progress-bar-animated ${
                        percent > 85 ? "bg-rose-500" : percent > 60 ? "bg-amber-500" : "bg-gradient-to-r from-indigo-500 to-emerald-400"
                      }`}
                      style={{ width: `${Math.max(4, percent)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Server-side limits prevent unexpected charges. Unused units do not roll over.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-4 border-t border-slate-800 flex flex-col gap-2">
                <Link href="/pricing" className="w-full">
                  <Button variant="outline" size="sm" className="w-full">
                    Upgrade / Switch Plan
                  </Button>
                </Link>

                {subscription && !canceled && subscription.status !== "FAILED" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                    onClick={() => setCancelModalOpen(true)}
                    disabled={canceling}
                  >
                    Cancel Subscription
                  </Button>
                )}
              </CardFooter>
            </Card>
          </Tilt3DCard>
        </ScrollReveal>

        {/* Live Interactive AI Console (2 cols) */}
        <ScrollReveal delay={120} direction="cinema" className="lg:col-span-2">
          <Card className="glass-panel border-scan h-full">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      Interactive AI Assistant
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Runs queries directly against the metered server gateway.
                    </CardDescription>
                  </div>
                </div>

              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {chatError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center">
                  <AlertTriangle className="w-4 h-4 mr-2 shrink-0" />
                  <span>{chatError}</span>
                </div>
              )}

              <form onSubmit={handleRunAICall} className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {AI_SERVICES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setService(item.value)}
                      className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium border transition-colors ${
                        service === item.value
                          ? "bg-indigo-600/25 border-indigo-500/50 text-indigo-200"
                          : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 mr-1">Try prompt:</span>
                  {STARTER_PROMPTS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setService(preset.service);
                        setPrompt(preset.prompt);
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] bg-slate-900/90 border border-slate-800 text-slate-300 hover:border-indigo-500/40 hover:text-white transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  placeholder="Ask a software engineering or technology-learning question..."
                  className="w-full bg-slate-950/90 border border-slate-700 rounded-xl p-3.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-[11px] text-slate-500 font-mono">
                    Consumes 1 unit per analysis call
                  </span>
                  <Button
                    type="submit"
                    size="sm"
                    className="btn-primary-glow btn-shimmer w-full sm:w-auto min-h-[40px]"
                    loading={submitting}
                    disabled={!prompt.trim()}
                  >
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    Run AI Analysis
                  </Button>
                </div>
              </form>

              {history.length > 0 && (
                <div className="space-y-3 pt-2">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 bg-slate-950/95 rounded-xl border border-indigo-500/25 space-y-2 animate-scale-in"
                    >
                      <div className="flex items-center justify-between text-xs text-indigo-400 font-semibold border-b border-slate-800 pb-2">
                        <span className="flex items-center">
                          <Sparkles className="w-3.5 h-3.5 mr-1" />
                          {entry.service.replace(/_/g, " ")}
                        </span>
                        <Badge variant="brand">AI-generated</Badge>
                      </div>
                      <div className="text-xs text-slate-400">
                        <strong className="text-slate-200">Prompt:</strong> {entry.prompt}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed pt-1">
                        {entry.reply}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {usageLogs.length > 0 && (
                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <div className="text-xs font-semibold text-slate-300">Recent Metered Usage</div>
                  <div className="divide-y divide-slate-800/60 border border-slate-800 rounded-xl bg-slate-950/60 text-xs">
                    {usageLogs.map((u) => (
                      <div key={u.id} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-slate-300">{u.serviceName}</span>
                        <span className="text-slate-500">
                          {u.unitsConsumed} unit • {formatDateTime(u.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Cancellation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Confirm Subscription Cancellation"
        description="Please review what happens when you cancel your subscription."
      >
        <div className="space-y-4 text-xs text-slate-300">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2 text-amber-300">
            <div className="font-semibold flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1.5 shrink-0" />
              Access remains until period end
            </div>
            <p className="text-[11px]">
              {subscription?.status === "PAST_DUE"
                ? "AI access is paused while payment is past due. Cancellation asks Razorpay to stop future renewals; it does not restore access or issue a refund."
                : "After Razorpay confirms cancellation, no further renewal should be charged. Your paid AI plan access remains until "}
              {subscription?.status !== "PAST_DUE" && (
                <strong>{subscription ? formatDate(subscription.currentPeriodEnd) : "end of billing cycle"}</strong>
              )}
              {subscription?.status !== "PAST_DUE" && "."}
            </p>
          </div>

          <p className="text-slate-400">
            Cancellation does not automatically refund a charge. For a refund request, visit the Refund Centre.
          </p>

          {cancelError && (
            <p role="alert" className="text-rose-400">{cancelError}</p>
          )}

          <div className="flex justify-end space-x-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCancelModalOpen(false)}
            >
              Keep Subscription
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={canceling}
              onClick={handleCancelSubscription}
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
