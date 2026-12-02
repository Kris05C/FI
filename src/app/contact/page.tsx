import React from "react";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { BRAND_CONFIG } from "@/config/brand";
import { ContactForm } from "./contact-form";
import {
  Mail, Clock, ShieldCheck, Phone, MessageSquare,
  User, Sparkles, Building2, ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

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
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 opacity-10 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-20 right-10 w-72 h-72 opacity-10 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.5) 0%, transparent 70%)" }}
        />
        <div className="absolute inset-0 dot-grid opacity-15" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-up">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Support &amp; Help Desk
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight leading-tight">
              Contact &amp; Learner Support
            </h1>
            <p className="text-slate-400 mt-3 text-base leading-relaxed">
              Every query or issue submitted here is routed directly to our{" "}
              <strong className="text-slate-200">CEO</strong> and{" "}
              <strong className="text-slate-200">CFO</strong> for transparent, fast resolution.
            </p>
          </div>

          {user && (
            <Link
              href="/dashboard/support"
              className="inline-flex items-center whitespace-nowrap px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors shrink-0"
            >
              View My Submitted Tickets
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 animate-fade-in-up delay-100">
            <ContactForm initialUser={user} />
          </div>

          <div className="space-y-5 animate-fade-in-up delay-200">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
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
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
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
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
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

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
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
          </div>
        </div>
      </div>
    </div>
  );
}
