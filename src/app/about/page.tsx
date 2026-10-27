import React from "react";
import Link from "next/link";
import { Mail, ShieldCheck, Terminal, Award, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
          About FI
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Engineered for Rigorous Production Learning
        </h1>
        <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
          FI was established with a single mission: bridge the gap between superficial tutorial code and real-world, enterprise-ready full-stack systems and autonomous AI tooling.
        </p>
      </div>

      {/* Founder Section */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="text-center md:text-left">
            <div className="w-28 h-28 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-4xl text-white shadow-xl shadow-indigo-600/30 mx-auto md:mx-0">
              KS
            </div>
            <h2 className="text-xl font-bold text-white mt-4">Krishna Sharma</h2>
            <div className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">
              Founder & Chief Executive Officer
            </div>
            <a
              href="mailto:chaurasiyakrishn05@gmail.com"
              className="inline-flex items-center text-xs text-slate-400 hover:text-white mt-2 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 mr-1 text-indigo-400" />
              chaurasiyakrishn05@gmail.com
            </a>
          </div>

          <div className="md:col-span-2 space-y-4 text-sm text-slate-300 leading-relaxed">
            <h3 className="text-lg font-bold text-white">Founder's Note</h3>
            <p>
              "Most online courses teach toy applications that fall apart the moment you encounter real network latency, payment reconciliation disputes, or high-throughput concurrency. At FI, every curriculum is built upon actual production architectures: strict TypeScript linting, server-side permission gating, integer-paise financial precision, and observable background agent sidecars."
            </p>
            <p>
              "We maintain complete financial integrity: clear refund timelines, masked payment references, and an auditable lifecycle. If you ever have a question or need direct guidance, reach out to me directly."
            </p>
          </div>
        </div>
      </div>

      {/* Core Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <Terminal className="w-8 h-8 text-indigo-400" />
          <h3 className="text-lg font-bold text-white">Production-Minded</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            No shallow mockups. We teach strict typing, database indexes, Docker multi-stage builds, and server-side RBAC authorization.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <ShieldCheck className="w-8 h-8 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">Financial Integrity</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            All prices and taxes are calculated in integer paise. Transparent 14-day refund policy with real-time tracking from request to settlement.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <Users className="w-8 h-8 text-amber-400" />
          <h3 className="text-lg font-bold text-white">Accessible to All</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Mobile-first responsive design conforming strictly to WCAG 2.2 AA accessibility, visible focus states, and reduced motion modes.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-8 border-t border-slate-800">
        <h3 className="text-xl font-bold text-white mb-4">
          Ready to elevate your engineering skills?
        </h3>
        <div className="flex justify-center space-x-4">
          <Link href="/courses">
            <Button size="lg">Explore Courses</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline" size="lg">Contact Founder & Support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
