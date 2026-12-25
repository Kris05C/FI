"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Edit3, Power, AlertCircle } from "lucide-react";

export function PlanActions({
  plan,
}: {
  plan: {
    id: string;
    slug: string;
    name: string;
    description: string;
    monthlyPricePaise: number;
    yearlyPricePaise: number;
    monthlyQuotaUnits: number;
    features: string[];
    razorpayMonthlyPlanId: string;
    razorpayYearlyPlanId: string;
    popular: boolean;
    active: boolean;
  };
}) {
  const router = useRouter();
  const [toggling, setToggling] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(plan.name);
  const [description, setDescription] = useState(plan.description);
  const [monthlyPriceRupees, setMonthlyPriceRupees] = useState(
    String(Math.round(plan.monthlyPricePaise / 100))
  );
  const [yearlyPriceRupees, setYearlyPriceRupees] = useState(
    String(Math.round(plan.yearlyPricePaise / 100))
  );
  const [monthlyQuotaUnits, setMonthlyQuotaUnits] = useState(String(plan.monthlyQuotaUnits));
  const [featuresText, setFeaturesText] = useState(plan.features.join("\n"));
  const [razorpayMonthlyPlanId, setRazorpayMonthlyPlanId] = useState(plan.razorpayMonthlyPlanId);
  const [razorpayYearlyPlanId, setRazorpayYearlyPlanId] = useState(plan.razorpayYearlyPlanId);
  const [popular, setPopular] = useState(plan.popular);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleActive = async () => {
    setToggling(true);
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !plan.active }),
      });
      if (res.ok) router.refresh();
    } finally {
      setToggling(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          monthlyPriceRupees: Number(monthlyPriceRupees),
          yearlyPriceRupees: Number(yearlyPriceRupees),
          monthlyQuotaUnits: Number(monthlyQuotaUnits),
          features: featuresText,
          razorpayMonthlyPlanId,
          razorpayYearlyPlanId,
          popular,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update plan");
      setEditOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update plan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" loading={toggling} onClick={handleToggleActive}>
          <Power className={`w-3.5 h-3.5 mr-1 ${plan.active ? "text-amber-400" : "text-emerald-400"}`} />
          {plan.active ? "Deactivate" : "Activate"}
        </Button>

        <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
          <Edit3 className="w-3.5 h-3.5 mr-1" />
          Edit
        </Button>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => !saving && setEditOpen(false)}
        title={`Edit Plan: ${plan.name}`}
        description={`Slug: ${plan.slug}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Plan Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Monthly (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={monthlyPriceRupees}
                onChange={(e) => setMonthlyPriceRupees(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Yearly (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={yearlyPriceRupees}
                onChange={(e) => setYearlyPriceRupees(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Monthly Quota</label>
              <input
                type="number"
                min={1}
                required
                value={monthlyQuotaUnits}
                onChange={(e) => setMonthlyQuotaUnits(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Razorpay Monthly Plan ID</label>
              <input
                type="text"
                value={razorpayMonthlyPlanId}
                onChange={(e) => setRazorpayMonthlyPlanId(e.target.value)}
                placeholder="plan_..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Razorpay Yearly Plan ID</label>
              <input
                type="text"
                value={razorpayYearlyPlanId}
                onChange={(e) => setRazorpayYearlyPlanId(e.target.value)}
                placeholder="plan_..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Features (one per line)</label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={popular}
              onChange={(e) => setPopular(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950"
            />
            Highlight as &quot;Most Popular&quot;
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
