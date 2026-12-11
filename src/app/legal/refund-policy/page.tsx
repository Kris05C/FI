import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "Fi Refund & Cancellation Policy — 14-day course refund window and transparent lifecycle.",
};

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <ScrollReveal>
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-4 flex items-center justify-between text-xs text-indigo-300">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-indigo-400" />
            <span>
              <strong>Legal Policy Template:</strong> Configured for FI platform. Review with legal counsel before production launch.
            </span>
          </div>
          <Badge variant="brand">Configurable Policy</Badge>
        </div>
      </ScrollReveal>

      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
            FI Refund &amp; Cancellation Policy
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Last updated: October 27, 2026 • Effective immediately
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={80}>
        <div className="glass-panel rounded-2xl p-6 sm:p-8 text-sm text-slate-300 space-y-6 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-bold font-display text-white">1. Core Principles of Financial Integrity</h2>
            <p>
              At <strong>FI</strong> (founded by Krishna Chaurasiya, contact: <code>chaurasiyakrishn05@gmail.com</code> / <code>+91 7559315089</code>), we believe in transparent, honest, and auditable financial operations. All fees, taxes, and prices are accounted for in integer paise. We distinguish strictly between <strong>Subscription Cancellation</strong> (which prevents future billing renewals) and <strong>Payment Refunds</strong> (which reverse captured funds).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold font-display text-white">2. Technology Course Refunds (14-Day Window)</h2>
            <p>
              Learners enrolled in individual self-paced or cohort-based technology courses are entitled to a full refund within <strong>14 calendar days</strong> of the original purchase date, subject to the following fair-use conditions:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-400">
              <li>The learner has not completed more than 20% of the course curriculum.</li>
              <li>No verifiable Certificate of Completion has been generated or issued for the course.</li>
              <li>No automated code abuse or intellectual property violation has been flagged on the account.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold font-display text-white">3. Recurring AI Subscriptions &amp; Cancellations</h2>
            <p>
              Subscribers to FI AI Plans (Free Explorer, Starter AI, Pro Engineer, Team &amp; Enterprise) may cancel their recurring subscriptions at any time directly through their <Link href="/dashboard/ai-plan" className="text-indigo-400 hover:underline">Learner Dashboard</Link>.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-400">
              <li>
                <strong>Cancellation:</strong> Stops all subsequent renewals immediately. Your active quota and access remain completely valid through the conclusion of the currently paid billing period.
              </li>
              <li>
                <strong>Subscription Refunds:</strong> Subject to a 48-hour grace window from initial signup, provided fewer than 10% of monthly AI interaction quota units have been consumed.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold font-display text-white">4. The Auditable Refund Lifecycle</h2>
            <p>
              FI maintains an explicit, verifiable refund state machine:
            </p>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-indigo-300">
              requested → under_review → approved → processing → refunded | rejected
            </div>
            <p>
              Settlement timing is dictated by banking and UPI network clearing houses (typically 2 to 5 business days from provider confirmation). You can track your status in the <Link href="/dashboard/refunds" className="text-indigo-400 hover:underline">Refund Centre</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold font-display text-white">5. How to Initiate a Refund Request</h2>
            <p>
              To request a refund, navigate to your <Link href="/dashboard/orders" className="text-indigo-400 hover:underline">Orders &amp; Receipts</Link> tab, select the completed order, and click &quot;Request Refund&quot;, or submit a ticket directly to <Link href="/contact" className="text-indigo-400 hover:underline">Learner Support</Link>.
            </p>
          </section>
        </div>
      </ScrollReveal>
    </div>
  );
}
