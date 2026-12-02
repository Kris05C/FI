"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, BookOpen, Sparkles, User, ShieldCheck, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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

  /* Scroll-aware styling */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl shadow-lg shadow-black/20"
          : "border-b border-transparent bg-slate-950/60 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Brand Logo ── */}
          <Link
            href="/"
            className="flex items-center space-x-2.5 group shrink-0"
            aria-label="Fi – Home"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center font-black font-display text-lg text-white shadow-md shadow-indigo-600/30 group-hover:shadow-indigo-500/50 group-hover:scale-110 transition-all duration-300">
              Fi
            </div>
            <span className="font-bold font-display text-lg text-white tracking-tight">
              Fi<span className="text-indigo-400">.</span>
            </span>
          </Link>

          {/* ── Desktop Nav ── */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative inline-flex items-center px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 group/navlink ${
                    active
                      ? "text-white bg-indigo-500/15 border border-indigo-500/20"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 mr-1.5 opacity-70 group-hover/navlink:opacity-100 transition-opacity" />}
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-indigo-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* ── Right Actions ── */}
          <div className="hidden md:flex items-center space-x-2.5">
            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/50 hover:border-indigo-400/60 transition-all"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="hover:bg-slate-700 transition-all"
                  >
                    <User className="w-3.5 h-3.5 mr-1.5" />
                    {user.name.split(" ")[0]}
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white border-0 btn-primary-glow transition-all"
                  >
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* ── Mobile Hamburger ── */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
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

      {/* ── Mobile Drawer ── */}
      <div
        ref={mobileRef}
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileOpen ? "max-h-[480px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {NAV_LINKS.map((link, i) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "text-white bg-indigo-500/15 border border-indigo-500/20"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
                style={{ transitionDelay: `${i * 40}ms` }}
              >
                {Icon && <Icon className="w-4 h-4 mr-2.5 opacity-70" />}
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-800 space-y-2 mt-2">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    <User className="w-3.5 h-3.5 mr-1.5" />
                    Dashboard
                  </Button>
                </Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="w-full justify-center border-indigo-500/40 text-indigo-300">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                      Admin Console
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button variant="ghost" size="sm" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm" className="w-full justify-center bg-indigo-600 hover:bg-indigo-500 border-0">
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
