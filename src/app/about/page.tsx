import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck, Terminal, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND_CONFIG } from "@/config/brand";
import { FounderAvatar } from "@/components/ui/founder-avatar";
import { ScrollReveal, Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "About Fi & Leadership",
  description: "Learn about FI's mission to combine AI subscriptions with practical technology learning.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Fi & Leadership | Fi",
    description: "Learn about FI's mission to combine AI subscriptions with practical technology learning.",
    url: "/about",
  },
};

export default function AboutPage() {
  const { founderName, founderAvatarUrl } = BRAND_CONFIG;

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-80 pointer-events-none opacity-35">
        <Ambient3DCanvas variant="emerald" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10 sm:space-y-16 relative z-10">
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
              FI is building AI subscriptions and technology courses for learners navigating a changing technology landscape. Our goal is to help people keep learning as tools, practices, and industries evolve.
            </p>
          </div>
        </ScrollReveal>

        {/* Founder & Leadership Section */}
        <ScrollReveal direction="cinema" delay={80}>
          <Tilt3DCard intensity={5} className="rounded-3xl">
            <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/85 to-indigo-950/50 backdrop-blur-xl border border-indigo-500/25 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-12 shadow-2xl space-y-6 sm:space-y-8 border-scan">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                <div className="text-center md:text-left flex flex-col items-center md:items-start">
                  <FounderAvatar
                    name={founderName}
                    src={founderAvatarUrl}
                    size="lg"
                    className="animate-float"
                  />
                  <h2 className="text-xl font-bold font-display text-white mt-4">{founderName}</h2>
                  <div className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">
                    Founder &amp; Chief Executive Officer
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4 text-sm text-slate-300 leading-relaxed">
                  <h3 className="text-lg font-bold font-display text-white">Our Mission</h3>
                  <p>
                    Technology changes quickly. FI aims to pair AI-assisted learning with practical courses that explain concepts, build skills, and help learners apply what they study.
                  </p>
                  <p>
                    Course topics, prerequisites, project work, and update dates should be clearly stated on each course page. We do not promise employment outcomes or claim a course is current unless its materials have been reviewed.
                  </p>
                </div>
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
              desc: "Our goal is to teach practical technology concepts with clear prerequisites, hands-on work, and course materials reviewed as tools evolve.",
            },
            {
              icon: ShieldCheck,
              color: "text-emerald-400",
              bg: "bg-emerald-500/10 border-emerald-500/25",
              title: "Financial Integrity",
              desc: "INR amounts use integer paise in financial calculations. Refund eligibility and timing are governed by the published policy and applicable law.",
            },
            {
              icon: Users,
              color: "text-amber-400",
              bg: "bg-amber-500/10 border-amber-500/25",
              title: "Accessible to All",
              desc: "The interface is designed for different screen sizes. Accessibility conformance should be checked against the supported standards before launch.",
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
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
