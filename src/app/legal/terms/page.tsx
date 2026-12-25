import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { ScrollReveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Fi Terms of Service — account security, intellectual property, and AI subscription fair use.",
  alternates: { canonical: "/legal/terms" },
};

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Effective Date: October 27, 2026 • Operator: {BRAND_CONFIG.legalName}
            {BRAND_CONFIG.gstin ? ` • GSTIN: ${BRAND_CONFIG.gstin}` : ""}
          </p>
          <p className="text-sm text-amber-300 mt-4">
            Draft for review: confirm the legal operator, jurisdiction, consumer terms, and contact process with qualified counsel before accepting customers.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={80}>
        <div className="glass-panel rounded-2xl p-6 sm:p-8 text-sm text-slate-300 space-y-6 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">1. Agreement to Terms</h2>
            <p>
              By accessing or using FI, you agree to the terms that apply to the service in your jurisdiction. The legal operator and final terms must be published before launch. For questions, use the <Link href="/contact" className="text-indigo-400 hover:underline">support form</Link>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">2. User Accounts &amp; Security</h2>
            <p>
              You are responsible for safeguarding the credentials you use to access your FI account. You must notify us immediately upon becoming aware of any breach of security or unauthorized use.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">3. Intellectual Property &amp; Course Materials</h2>
            <p>
              Course videos, curricula, code snippets, and exercise materials provided on FI are the exclusive intellectual property of FI and its instructors. Commercial redistribution, scraping, or public hosting of private lesson media is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">4. AI Subscription Fair Use</h2>
            <p>
              Subscribers receive monthly interaction quotas according to their selected tier. Automated exploitation, token resale, or sending prompts containing malicious exploits, unauthorized personal data, or harmful instructions will result in immediate termination without refund.
            </p>
          </section>
        </div>
      </ScrollReveal>
    </div>
  );
}
