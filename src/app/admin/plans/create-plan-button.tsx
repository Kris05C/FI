"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Plus, AlertCircle } from "lucide-react";

export function CreatePlanButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [monthlyPriceRupees, setMonthlyPriceRupees] = useState("0");
  const [yearlyPriceRupees, setYearlyPriceRupees] = useState("0");
  const [monthlyQuotaUnits, setMonthlyQuotaUnits] = useState("100");
  const [featuresText, setFeaturesText] = useState(
    "100 AI usage units per calendar month\nFi AI chat access"
  );
  const [razorpayMonthlyPlanId, setRazorpayMonthlyPlanId] = useState("");
  const [razorpayYearlyPlanId, setRazorpayYearlyPlanId] = useState("");
  const [popular, setPopular] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug.trim().toLowerCase(),
          name,
          description,
          monthlyPriceRupees: Number(monthlyPriceRupees),
          yearlyPriceRupees: Number(yearlyPriceRupees),
          monthlyQuotaUnits: Number(monthlyQuotaUnits),
          features: featuresText,
          razorpayMonthlyPlanId,
          razorpayYearlyPlanId,
          popular,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create plan");

      setOpen(false);
      setSlug("");
      setName("");
      setDescription("");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4 mr-1.5" />
        Create Plan
      </Button>

      <Modal
        isOpen={open}
        onClose={() => !loading && setOpen(false)}
        title="Create Subscription Plan"
        description="Configure pricing in INR, monthly AI quota units, and optional Razorpay recurring Plan IDs."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Slug *</label>
              <input
                type="text"
                required
                pattern="[a-z0-9-]+"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                placeholder="free / pro / starter"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plan Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Pro Engineer"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description *</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Monthly AI usage allowance for active builders."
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
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Features (one per line)
            </label>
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
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={loading}>
              Save Plan
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
