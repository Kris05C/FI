import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Mail, Phone, MessageSquare, ShieldCheck, Terminal, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND_CONFIG } from "@/config/brand";
import { ScrollReveal, Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "About Fi & Leadership",
  description:
    "Learn about Fi's mission, engineering philosophy, and leadership team — Krishna Chaurasiya (CEO & Founder) and Shree (CFO).",
};

export default function AboutPage() {
  const {
    founderName,
    founderEmail,
    founderPhone,
    founderPhoneRaw,
    cfoName,
    cfoEmail,
  } = BRAND_CONFIG;

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-80 pointer-events-none opacity-35">
        <Ambient3DCanvas variant="emerald" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 relative z-10">
        {/* Hero */}
        <ScrollReveal direction="cinema">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold badge-shine">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>About Fi</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
              Engineered for <span className="text-animate-gradient">Rigorous Production</span> Learning
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Fi was established with a single mission: bridge the gap between superficial tutorial code and real-world, enterprise-ready full-stack systems and autonomous AI tooling.
            </p>
          </div>
        </ScrollReveal>

        {/* Founder & Leadership Section */}
        <ScrollReveal direction="cinema" delay={80}>
          <Tilt3DCard intensity={5} className="rounded-3xl">
            <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/85 to-indigo-950/50 backdrop-blur-xl border border-indigo-500/25 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-8 border-scan">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                <div className="text-center md:text-left">
                  <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-400 flex items-center justify-center font-black font-display text-4xl text-white shadow-xl shadow-indigo-600/35 mx-auto md:mx-0 animate-float">
                    KC
                  </div>
                  <h2 className="text-xl font-bold font-display text-white mt-4">{founderName}</h2>
                  <div className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">
                    Founder &amp; Chief Executive Officer
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div>
                      <a
                        href={`mailto:${founderEmail}`}
                        className="inline-flex items-center text-slate-300 hover:text-white transition-colors break-all"
                      >
                        <Mail className="w-3.5 h-3.5 mr-1.5 text-indigo-400 shrink-0" />
                        {founderEmail}
                      </a>
                    </div>
                    <div className="flex items-center justify-center md:justify-start space-x-2 pt-1">
                      <a
                        href={`tel:+91${founderPhoneRaw}`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-medium transition-colors"
                      >
                        <Phone className="w-3 h-3 mr-1 shrink-0" />
                        {founderPhone}
                      </a>
                      <a
                        href={`https://wa.me/91${founderPhoneRaw}?text=Hello%20Krishna%20Chaurasiya`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-colors"
                      >
                        <MessageSquare className="w-3 h-3 mr-1 shrink-0" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4 text-sm text-slate-300 leading-relaxed">
                  <h3 className="text-lg font-bold font-display text-white">Founder&apos;s Note</h3>
                  <p>
                    &quot;Most online courses teach toy applications that fall apart the moment you encounter real network latency, payment reconciliation disputes, or high-throughput concurrency. At Fi, every curriculum is built upon actual production architectures: strict TypeScript linting, server-side permission gating, integer-paise financial precision, and observable background agent sidecars.&quot;
                  </p>
                  <p>
                    &quot;We maintain complete financial integrity: clear refund timelines, masked payment references, and an auditable lifecycle. If you ever have a question or need direct guidance, reach out directly at <strong className="text-emerald-400">{founderPhone}</strong> or submit a ticket to our CEO &amp; CFO desk.&quot;
                  </p>
                </div>
              </div>

              {/* CFO Row */}
              <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center font-bold font-display text-violet-300 shrink-0">
                    CF
                  </div>
                  <div>
                    <div className="text-sm font-bold font-display text-white">{cfoName}</div>
                    <div className="text-xs text-violet-400 font-medium">
                      Chief Financial Officer — Billing, Refunds &amp; Governance
                    </div>
                  </div>
                </div>
                <a
                  href={`mailto:${cfoEmail}`}
                  className="inline-flex items-center text-xs text-violet-300 hover:text-violet-200 bg-slate-950/90 border border-slate-800 px-3.5 py-2 rounded-xl transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 mr-1.5 text-violet-400 shrink-0" />
                  {cfoEmail}
                </a>
              </div>
            </div>
          </Tilt3DCard>
        </ScrollReveal>

        {/* Core Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[
            {
              icon: Terminal,
              color: "text-indigo-400",
              bg: "bg-indigo-500/10 border-indigo-500/25",
              title: "Production-Minded",
              desc: "Production-oriented learning. We teach strict typing, database indexes, Docker multi-stage builds, and server-side RBAC authorization.",
            },
            {
              icon: ShieldCheck,
              color: "text-emerald-400",
              bg: "bg-emerald-500/10 border-emerald-500/25",
              title: "Financial Integrity",
              desc: "All prices and taxes are calculated in integer paise. Transparent 14-day refund policy with real-time tracking from request to settlement.",
            },
            {
              icon: Users,
              color: "text-amber-400",
              bg: "bg-amber-500/10 border-amber-500/25",
              title: "Accessible to All",
              desc: "Mobile-first responsive design conforming strictly to WCAG 2.2 AA accessibility, visible focus states, and reduced motion modes.",
            },
          ].map((p, idx) => (
            <ScrollReveal key={p.title} delay={idx * 100} direction="cinema">
              <Tilt3DCard intensity={7} className="h-full rounded-2xl">
                <div className="h-full glass-card rounded-2xl p-6 space-y-3">
                  <div className={`w-11 h-11 rounded-xl border ${p.bg} flex items-center justify-center`}>
                    <p.icon className={`w-5 h-5 ${p.color}`} />
                  </div>
                  <h3 className="text-lg font-bold font-display text-white">{p.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
                </div>
              </Tilt3DCard>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA */}
        <ScrollReveal>
          <div className="text-center pt-8 border-t border-slate-800/70">
            <h3 className="text-xl font-bold font-display text-white mb-4">
              Ready to elevate your engineering skills?
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/courses">
                <Button size="lg" className="btn-primary-glow btn-shimmer">
                  Explore Courses
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg">
                  Contact Founder &amp; Support
                </Button>
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
