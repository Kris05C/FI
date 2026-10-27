import React from "react";
import Link from "next/link";
import { Mail, Shield, CheckCircle, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white text-lg">
                FI
              </div>
              <span className="text-white font-bold text-lg tracking-tight">FI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Production-focused technology courses and recurring AI-tool subscriptions designed for engineers, students, and teams.
            </p>
            <div className="pt-2">
              <p className="text-xs text-slate-300 font-medium">Founder & CEO: Krishna Sharma</p>
              <a
                href="mailto:chaurasiyakrishn05@gmail.com"
                className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center mt-1"
              >
                <Mail className="w-3.5 h-3.5 mr-1" />
                chaurasiyakrishn05@gmail.com
              </a>
            </div>
          </div>

          {/* Courses & Tracks */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Learning Paths
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  Full-Stack AI Engineering
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  Cloud Infrastructure & Kubernetes
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  React 19 & High-Perf UI Systems
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  TypeScript & Distributed Systems
                </Link>
              </li>
            </ul>
          </div>

          {/* AI Subscriptions & Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Platform & Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  AI Subscription Plans
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Learner Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/refunds" className="hover:text-white transition-colors">
                  Refund Center
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Support & Helpdesk
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Integrity & Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/legal/refund-policy" className="hover:text-white transition-colors">
                  Refund & Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Founder & Transparency
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <div>
            © {new Date().getFullYear()} FI. All rights reserved.
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center text-slate-400">
              <Shield className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              Secure Paise-Precision Billing
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
