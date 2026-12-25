import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { BRAND_CONFIG } from "@/config/brand";
import { ContactForm } from "./contact-form";
import { ScrollReveal, Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";
import { ArrowRight, Mail, ShieldCheck, TicketCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact FI Support",
  description: "Contact FI about technology courses, AI subscriptions, billing, or technical issues.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact FI Support | Fi",
    description: "Contact FI about technology courses, AI subscriptions, billing, or technical issues.",
    url: "/contact",
  },
};

export default async function ContactPage() {
  const user = await getSessionUser();

  return (
    <div className="relative min-h-[75dvh] overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-80 pointer-events-none opacity-30">
        <Ambient3DCanvas variant="indigo" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8 sm:space-y-12 z-10">
        <ScrollReveal direction="cinema">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold mb-4 badge-shine">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                FI Support
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight leading-tight">
                Contact <span className="text-animate-gradient">Support</span>
              </h1>
              <p className="text-slate-300 mt-3 text-base leading-relaxed">
                Send a question about courses, AI subscriptions, billing, or a technical issue.
                We&apos;ll provide a ticket reference so you can follow up.
              </p>
            </div>

            {user && (
              <Link
                href="/dashboard/support"
                className="inline-flex items-center whitespace-nowrap px-4 py-2 rounded-xl glass-card hover:border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors shrink-0"
              >
                View My Tickets
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <ScrollReveal delay={80} direction="cinema">
              <ContactForm initialUser={user} />
            </ScrollReveal>
          </div>

          <ScrollReveal delay={140} direction="cinema">
            <Tilt3DCard intensity={6} className="rounded-2xl">
              <div className="glass-panel rounded-2xl p-5 space-y-5">
                <div>
                  <p className="text-xs font-bold text-slate-200 uppercase tracking-wider font-display">
                    FI Support Desk
                  </p>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Support requests are stored in the helpdesk. Email notifications are sent
                    only when the support mailbox and mail service are configured.
                  </p>
                </div>

                {BRAND_CONFIG.supportEmail && (
                  <a
                    href={`mailto:${BRAND_CONFIG.supportEmail}`}
                    className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200 break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    {BRAND_CONFIG.supportEmail}
                  </a>
                )}

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <TicketCheck className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Sign in to view your submitted tickets and their status.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Avoid including passwords, payment credentials, or other sensitive
                      information in your message.
                    </p>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
