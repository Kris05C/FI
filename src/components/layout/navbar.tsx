"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen, Sparkles, User, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar({ user }: { user?: { name: string; role: string } | null }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/courses", label: "Courses", icon: BookOpen },
    { href: "/pricing", label: "AI Plans", icon: Sparkles },
    { href: "/about", label: "About FI" },
    { href: "/contact", label: "Support" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center font-black text-xl text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              FI
            </div>
            <span className="font-bold text-lg text-white tracking-tight">
              FI<span className="text-indigo-400">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const active = pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "text-white bg-slate-800/80"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4 mr-1.5 opacity-70" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2">
                {user.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/40">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                      Admin Console
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard">
                  <Button variant="secondary" size="sm">
                    <User className="w-3.5 h-3.5 mr-1" />
                    Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/auth/signin">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 p-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Admin Console
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block">
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/signin" onClick={() => setMobileMenuOpen(false)} className="block">
                  <Button variant="outline" size="sm" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/courses" onClick={() => setMobileMenuOpen(false)} className="block">
                  <Button variant="primary" size="sm" className="w-full justify-center">
                    Explore Courses
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
