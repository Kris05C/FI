import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { BRAND_CONFIG } from "@/config/brand";
import { ContactForm } from "./contact-form";
import { ScrollReveal, Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";
import {
  Mail, Clock, ShieldCheck, Phone, MessageSquare,
  User, Sparkles, Building2, ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Learner Support",
  description:
    "Submit a support ticket routed directly to Fi's CEO and CFO for transparent, fast resolution.",
};

export default async function ContactPage() {
  const user = await getSessionUser();

  const ceo = {
    name:     BRAND_CONFIG.founderName,
    title:    "Founder & Chief Executive Officer",
    email:    BRAND_CONFIG.founderEmail,
    phone:    BRAND_CONFIG.founderPhone,
    phoneRaw: BRAND_CONFIG.founderPhoneRaw,
  };
  const cfo = {
    name:  BRAND_CONFIG.cfoName,
    title: "Chief Financial Officer",
    email: BRAND_CONFIG.cfoEmail,
  };

  const whatsappUrl = `https://wa.me/91${ceo.phoneRaw}?text=${encodeURIComponent(
    `Hello ${ceo.name}, I have an inquiry regarding Fi.`
  )}`;

  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-80 pointer-events-none opacity-30">
        <Ambient3DCanvas variant="indigo" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 z-10">
        <ScrollReveal direction="cinema">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold mb-4 badge-shine">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Support &amp; Help Desk
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight leading-tight">
                Contact &amp; <span className="text-animate-gradient">Learner Support</span>
              </h1>
              <p className="text-slate-300 mt-3 text-base leading-relaxed">
                Every query or issue submitted here is routed directly to our{" "}
                <strong className="text-white">CEO</strong> and{" "}
                <strong className="text-white">CFO</strong> for transparent, fast resolution.
              </p>
            </div>

            {user && (
              <Link
                href="/dashboard/support"
                className="inline-flex items-center whitespace-nowrap px-4 py-2 rounded-xl glass-card hover:border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors shrink-0"
              >
                View My Submitted Tickets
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

          <div className="space-y-5">
            <ScrollReveal delay={140} direction="cinema">
              <Tilt3DCard intensity={6} className="rounded-2xl">
                <div className="glass-panel rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                    <User className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-display">
                      Executive Support Desk
                    </span>
                  </div>

                  {/* CEO */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-xs font-bold font-display text-indigo-400 shrink-0">
                        KC
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white font-display truncate">{ceo.name}</div>
                        <div className="text-xs text-indigo-400 font-medium">{ceo.title}</div>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                        <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{ceo.phone}</span>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`tel:+91${ceo.phoneRaw}`}
                          className="flex-1 text-center px-2 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition-colors"
                        >
                          Call
                        </a>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors inline-flex items-center justify-center gap-1"
                        >
                          <MessageSquare className="w-3 h-3 shrink-0" />
                          WhatsApp
                        </a>
                      </div>
                      <a
                        href={`mailto:${ceo.email}`}
                        className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors break-all"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span>{ceo.email}</span>
                      </a>
                    </div>
                  </div>

                  {/* CFO */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-xs font-bold font-display text-violet-400 shrink-0">
                        CF
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white font-display truncate">{cfo.name}</div>
                        <div className="text-xs text-violet-400 font-medium">{cfo.title}</div>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800">
                      <a
                        href={`mailto:${cfo.email}`}
                        className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors break-all"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span>{cfo.email}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </ScrollReveal>

            <ScrollReveal delay={200} direction="cinema">
              <Tilt3DCard intensity={5} className="rounded-2xl">
                <div className="glass-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                    <Building2 className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-display">
                      Service Commitments
                    </span>
                  </div>

                  {[
                    {
                      icon: Clock,
                      color: "text-amber-400",
                      title: "24-Hour Response SLA",
                      desc: "Every ticket is reviewed within 24 business hours (Mon–Sat).",
                    },
                    {
                      icon: ShieldCheck,
                      color: "text-emerald-400",
                      title: "Financial Integrity Guarantee",
                      desc: "Auditable refund lifecycle with masked receipt references.",
                    },
                    {
                      icon: Mail,
                      color: "text-indigo-400",
                      title: "Dual Executive Notification",
                      desc: "Every ticket notifies both CEO & CFO simultaneously.",
                    },
                  ].map(({ icon: Icon, color, title, desc }) => (
                    <div key={title} className="flex items-start gap-3">
                      <Icon className={`w-4 h-4 ${color} mt-0.5 shrink-0`} />
                      <div>
                        <div className="text-xs font-semibold text-white font-display">{title}</div>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Tilt3DCard>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  );
}
