import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { ScrollReveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Fi Privacy Policy — data protection, masked payment references, and retention standards.",
  alternates: { canonical: "/legal/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Effective Date: October 27, 2026 • Operator: {BRAND_CONFIG.legalName}
            {BRAND_CONFIG.businessAddress ? ` • ${BRAND_CONFIG.businessAddress}` : ""}
          </p>
          <p className="text-sm text-amber-300 mt-4">
            Draft for review: document the actual data collected, processors, retention periods, user rights, and applicable regional requirements before launch.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={80}>
        <div className="glass-panel rounded-2xl p-6 sm:p-8 text-sm text-slate-300 space-y-6 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">1. Information We Collect</h2>
            <p>
              FI processes account, learning, support, and payment-related information needed to provide the service. Finalize and verify this description against the production configuration and payment provider before launch.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">2. Receipt Privacy &amp; Masked References</h2>
            <p>
              Payment references may be displayed in masked form. Document the specific data visible to users, administrators, and service providers in the final policy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">3. Data Retention &amp; Deletion Requests</h2>
            <p>
              Users may submit privacy questions or requests through the <Link href="/contact" className="text-indigo-400 hover:underline">support form</Link>. Publish the verified retention and deletion process before launch.
            </p>
          </section>
        </div>
      </ScrollReveal>
    </div>
  );
}
