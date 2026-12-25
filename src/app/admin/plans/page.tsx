import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canManagePlans } from "@/lib/permissions/rbac";
import { formatPaise } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { CreatePlanButton } from "./create-plan-button";
import { PlanActions } from "./plan-actions";

export const dynamic = "force-dynamic";

function parseFeatures(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export default async function AdminPlansPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canManagePlans(user.role)) {
    redirect("/admin/courses");
  }

  const plans = await prisma.plan.findMany({
    include: {
      _count: { select: { subscriptions: true } },
    },
    orderBy: { monthlyPricePaise: "asc" },
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              AI Subscription Plans &amp; Razorpay Mapping
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Create and manage SaaS subscription tiers, monthly AI usage quotas, and Razorpay recurring Plan IDs.
            </p>
          </div>
          <CreatePlanButton />
        </div>
      </ScrollReveal>

      {plans.length === 0 ? (
        <Card className="p-10 text-center space-y-3 glass-card">
          <h3 className="text-lg font-bold font-display text-white">No subscription plans configured</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Create your first AI plan (starting with a free tier and your approved paid tiers) to populate the pricing page.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {plans.map((plan, idx) => {
            const features = parseFeatures(plan.featuresJson);
            return (
              <ScrollReveal key={plan.id} delay={idx * 50} direction="cinema">
                <Tilt3DCard intensity={3} className="rounded-2xl">
                  <Card className="p-6 glass-card">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold font-display text-white">
                            {plan.name}
                          </h3>
                          <span className="font-mono text-[11px] text-slate-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-lg">
                            {plan.slug}
                          </span>
                          <Badge variant={plan.active ? "success" : "neutral"}>
                            {plan.active ? "Active" : "Inactive"}
                          </Badge>
                          {plan.popular && <Badge variant="brand">Popular</Badge>}
                        </div>

                        <p className="text-xs text-slate-400">{plan.description}</p>

                        <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono">
                          <span>Monthly: {formatPaise(plan.monthlyPricePaise)}</span>
                          <span>Yearly: {formatPaise(plan.yearlyPricePaise)}</span>
                          <span>Quota: {plan.monthlyQuotaUnits.toLocaleString()} units/mo</span>
                          <span>Subscriptions: {plan._count.subscriptions}</span>
                        </div>

                        <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1 font-mono">
                          <span>Razorpay Monthly ID: {plan.razorpayMonthlyPlanId || "Not set"}</span>
                          <span>Razorpay Yearly ID: {plan.razorpayYearlyPlanId || "Not set"}</span>
                        </div>

                        {features.length > 0 && (
                          <div className="text-[11px] text-slate-400 pt-1">
                            Features: {features.join(" • ")}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        <PlanActions
                          plan={{
                            id: plan.id,
                            slug: plan.slug,
                            name: plan.name,
                            description: plan.description,
                            monthlyPricePaise: plan.monthlyPricePaise,
                            yearlyPricePaise: plan.yearlyPricePaise,
                            monthlyQuotaUnits: plan.monthlyQuotaUnits,
                            features,
                            razorpayMonthlyPlanId: plan.razorpayMonthlyPlanId || "",
                            razorpayYearlyPlanId: plan.razorpayYearlyPlanId || "",
                            popular: plan.popular,
                            active: plan.active,
                          }}
                        />
                      </div>
                    </div>
                  </Card>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
