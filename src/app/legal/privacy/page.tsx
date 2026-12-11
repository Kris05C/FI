import React from "react";
import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Fi Privacy Policy — data protection, masked payment references, and retention standards.",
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
            Effective Date: October 27, 2026 • Platform: FI
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={80}>
        <div className="glass-panel rounded-2xl p-6 sm:p-8 text-sm text-slate-300 space-y-6 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">1. Information We Collect</h2>
            <p>
              We collect account details (name, email, password hash) and transaction identifiers. We do <strong>NOT</strong> store or retain sensitive financial credentials such as complete card numbers, CVVs, or UPI PINs. All payment processing is conducted via authorized tokenized providers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">2. Receipt Privacy &amp; Masked References</h2>
            <p>
              In accordance with FI Financial Integrity standards, payment method identifiers on customer invoices and receipts are masked (e.g. <code>•••• 4242</code> or <code>user***@provider</code>). Transaction logs are accessible exclusively to authorized account holders and administrative staff.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold font-display text-white">3. Data Retention &amp; Deletion Requests</h2>
            <p>
              Users may request full account data export or permanent deletion at any time by contacting{" "}
              <code>chaurasiyakrishn05@gmail.com</code>.
            </p>
          </section>
        </div>
      </ScrollReveal>
    </div>
  );
}
