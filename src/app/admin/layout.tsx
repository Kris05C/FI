import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin } from "@/lib/permissions/rbac";
import {
  BarChart3,
  RotateCcw,
  BookOpen,
  Layers,
  Receipt,
  FileCheck2,
  ArrowLeft,
  Shield,
  LifeBuoy,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }

  const navLinks = [
    { href: "/admin", label: "Financial Analytics", icon: BarChart3 },
    { href: "/admin/refunds", label: "Refund Review Flow", icon: RotateCcw },
    { href: "/admin/courses", label: "Manage Courses", icon: BookOpen },
    { href: "/admin/orders", label: "Orders & Receipts", icon: Receipt },
    { href: "/admin/tickets", label: "Support Tickets", icon: LifeBuoy },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: FileCheck2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
      {/* Top Banner */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-indigo-500/30 rounded-2xl p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Admin & Governance Console
            </div>
            <div className="text-sm font-bold text-white">
              Role: {user.role} • Administrator: {user.name}
            </div>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center text-xs font-medium text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Return to Learner Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <aside className="md:col-span-1">
          <nav className="bg-slate-900 border border-slate-800 rounded-2xl p-2 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Admin Content Area */}
        <section className="md:col-span-3 space-y-8">{children}</section>
      </div>
    </div>
  );
}
