import React from "react";
import Link from "next/link";
import { Mail, Shield, Phone, MessageSquare, Zap } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

const footerLinks = {
  "Learning Paths": [
    { label: "Full-Stack AI Engineering", href: "/courses" },
    { label: "Cloud Infrastructure & Kubernetes", href: "/courses" },
    { label: "React 19 & High-Perf UI Systems", href: "/courses" },
    { label: "TypeScript & Distributed Systems", href: "/courses" },
  ],
  "Platform & Tools": [
    { label: "AI Subscription Plans", href: "/pricing" },
    { label: "Learner Dashboard", href: "/dashboard" },
    { label: "Refund Center", href: "/dashboard/refunds" },
    { label: "Support & Helpdesk", href: "/contact" },
  ],
  "Integrity & Policies": [
    { label: "Refund & Cancellation Policy", href: "/legal/refund-policy" },
    { label: "Terms of Service", href: "/legal/terms" },
    { label: "Privacy Policy", href: "/legal/privacy" },
    { label: "Founder & Transparency", href: "/about" },
  ],
};

export function Footer() {
  const {
    name,
    founderName,
    founderEmail,
    founderPhone,
    founderPhoneRaw,
    cfoName,
    cfoEmail,
  } = BRAND_CONFIG;
  const whatsappUrl = `https://wa.me/91${founderPhoneRaw}?text=${encodeURIComponent(
    `Hello ${founderName}, I have a question about Fi.`
  )}`;

  return (
    <footer
      className="border-t border-slate-800/60 bg-gradient-to-b from-slate-950 to-[#060a12] text-slate-400 text-sm"
      aria-label="Site footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 lg:gap-12">

          {/* ── Brand & Mission ── */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center font-black font-display text-white text-base shadow-lg shadow-indigo-600/25 group-hover:shadow-indigo-500/40 group-hover:scale-105 transition-all duration-300">
                Fi
              </div>
              <span className="text-white font-bold font-display text-lg tracking-tight">
                {name}<span className="text-indigo-400">.</span>
              </span>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Production-focused technology courses and AI-powered subscriptions for
              engineers, students, and teams building real-world systems.
            </p>

            {/* Leadership & Support Routing Card */}
            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/50 space-y-2.5">
              <div>
                <p className="text-xs text-slate-200 font-semibold font-display">
                  CEO &amp; Founder — {founderName}
                </p>
                <a
                  href={`mailto:${founderEmail}`}
                  aria-label={`Email ${founderName}`}
                  className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center transition-colors break-all mt-0.5"
                >
                  <Mail className="w-3 h-3 mr-1.5 shrink-0" />
                  {founderEmail}
                </a>
              </div>

              <div className="pt-2 border-t border-slate-800/70">
                <p className="text-xs text-slate-200 font-semibold font-display">
                  CFO &amp; Finance Desk — {cfoName}
                </p>
                <a
                  href={`mailto:${cfoEmail}`}
                  aria-label={`Email CFO ${cfoName}`}
                  className="text-xs text-violet-400 hover:text-violet-300 inline-flex items-center transition-colors break-all mt-0.5"
                >
                  <Mail className="w-3 h-3 mr-1.5 shrink-0" />
                  {cfoEmail}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                <a
                  href={`tel:+91${founderPhoneRaw}`}
                  aria-label={`Call ${founderName}`}
                  className="text-emerald-400 hover:text-emerald-300 inline-flex items-center font-medium transition-colors"
                >
                  <Phone className="w-3 h-3 mr-1 shrink-0" />
                  {founderPhone}
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp ${founderName}`}
                  className="text-slate-400 hover:text-emerald-400 inline-flex items-center transition-colors text-[11px]"
                >
                  <MessageSquare className="w-3 h-3 mr-1 shrink-0" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* ── Link Columns ── */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section} className="space-y-3">
              <h4 className="text-[11px] font-semibold font-display uppercase tracking-widest text-slate-300">
                {section}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-slate-400 hover:text-white transition-colors inline-block leading-relaxed hover:translate-x-0.5 transform duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-12 pt-8 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center space-x-1">
            <span>© {new Date().getFullYear()}</span>
            <span className="text-indigo-400 font-semibold">Fi</span>
            <span>· All rights reserved · Built with ♥ in India</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center text-slate-500">
              <Shield className="w-3 h-3 mr-1 text-emerald-500" />
              Paise-Precision Billing
            </span>
            <span className="inline-flex items-center text-slate-500">
              <Zap className="w-3 h-3 mr-1 text-amber-500" />
              14-Day Refund Policy
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
