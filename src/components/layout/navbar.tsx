"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen, Sparkles, User, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canAccessAdmin, canViewFinancialAnalytics } from "@/lib/permissions/rbac";

interface NavUser {
  name: string;
  role: string;
}

const NAV_LINKS = [
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/pricing", label: "AI Plans", icon: Sparkles },
  { href: "/about", label: "About Fi" },
  { href: "/contact", label: "Support" },
];

export function Navbar({ user }: { user?: NavUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const mobileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMobileOpen(false));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-2xl shadow-[0_12px_40px_-15px_rgba(0,0,0,0.8)]"
          : "border-b border-slate-900/40 bg-slate-950/55 backdrop-blur-xl"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo with 3D micro-tilt */}
          <Link
            href="/"
            className="flex items-center space-x-2.5 group shrink-0"
            aria-label="Fi – Home"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-400 flex items-center justify-center font-black font-display text-lg text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_6px_20px_-4px_rgba(99,102,241,0.6)] group-hover:shadow-indigo-500/70 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              Fi
            </div>
            <span className="font-bold font-display text-lg text-white tracking-tight">
              Fi<span className="text-indigo-400">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden md:flex items-center space-x-1 lg:space-x-1.5 p-1 rounded-2xl bg-slate-900/50 border border-slate-800/70 backdrop-blur-md"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative inline-flex items-center px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 group/navlink ${
                    active
                      ? "text-white bg-indigo-500/20 border border-indigo-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  {Icon && (
                    <Icon className="w-3.5 h-3.5 mr-1.5 opacity-75 group-hover/navlink:opacity-100 group-hover/navlink:text-indigo-300 transition-all" />
                  )}
                  {link.label}
                  {active && (
                    <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-2.5">
            {user ? (
              <>
                {canAccessAdmin(user.role) && (
                  <Link href={canViewFinancialAnalytics(user.role) ? "/admin" : "/admin/courses"}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/60 hover:border-indigo-400/60"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard">
                  <Button variant="secondary" size="sm">
                    <User className="w-3.5 h-3.5 mr-1.5 text-indigo-300" />
                    {user.name.split(" ")[0]}
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm" className="btn-primary-glow btn-shimmer">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <div className="relative w-6 h-6">
              <span
                className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
                  mobileOpen ? "opacity-100 rotate-0" : "opacity-0 rotate-90"
                }`}
              >
                <X className="w-5 h-5" />
              </span>
              <span
                className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
                  mobileOpen ? "opacity-0 -rotate-90" : "opacity-100 rotate-0"
                }`}
              >
                <Menu className="w-5 h-5" />
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        ref={mobileRef}
        className={`md:hidden transition-all duration-300 ease-in-out ${
          mobileOpen
            ? "max-h-[calc(100dvh-4.5rem)] opacity-100 overflow-y-auto overscroll-contain"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <div className="border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-2xl px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-1.5">
          {NAV_LINKS.map((link, i) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "text-white bg-indigo-500/15 border border-indigo-500/25"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
                style={{ transitionDelay: `${i * 40}ms` }}
              >
                {Icon && <Icon className="w-4 h-4 mr-2.5 opacity-75" />}
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-800 space-y-2 mt-2">
            {user ? (
              <>
                <Link href="/dashboard" className="block">
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    <User className="w-3.5 h-3.5 mr-1.5" />
                    Dashboard
                  </Button>
                </Link>
                {canAccessAdmin(user.role) && (
                  <Link href={canViewFinancialAnalytics(user.role) ? "/admin" : "/admin/courses"} className="block">
                    <Button variant="outline" size="sm" className="w-full justify-center border-indigo-500/40 text-indigo-300">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                      Admin Console
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="block">
                  <Button variant="ghost" size="sm" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup" className="block">
                  <Button size="sm" className="w-full justify-center btn-primary-glow">
                    Get Started Free
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
