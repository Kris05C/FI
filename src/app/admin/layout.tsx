import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  canAccessAdmin,
  canManageOrders,
  canManagePlans,
  canManageRefunds,
  canManageTickets,
  canManageUsers,
  canViewAuditLogs,
  canViewFinancialAnalytics,
} from "@/lib/permissions/rbac";
import { ArrowLeft, Shield } from "lucide-react";
import { SidebarNav, SidebarNavItem } from "@/components/layout/sidebar-nav";
import { Tilt3DCard } from "@/components/ui/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }

  const navLinks: SidebarNavItem[] = [
    ...(canViewFinancialAnalytics(user.role)
      ? [{ href: "/admin", label: "Financial Analytics", icon: "analytics" as const, exact: true }]
      : []),
    ...(canManageRefunds(user.role)
      ? [{ href: "/admin/refunds", label: "Refund Review Flow", icon: "refunds" as const }]
      : []),
    { href: "/admin/courses", label: "Manage Courses", icon: "courses" },
    ...(canManagePlans(user.role)
      ? [{ href: "/admin/plans", label: "AI Plans & Billing", icon: "plans" as const }]
      : []),
    ...(canManageUsers(user.role)
      ? [{ href: "/admin/users", label: "Users & Roles", icon: "users" as const }]
      : []),
    ...(canManageOrders(user.role)
      ? [{ href: "/admin/orders", label: "Orders & Receipts", icon: "orders" as const }]
      : []),
    ...(canManageTickets(user.role)
      ? [{ href: "/admin/tickets", label: "Support Tickets", icon: "support" as const }]
      : []),
    ...(canViewAuditLogs(user.role)
      ? [{ href: "/admin/audit-logs", label: "Audit Logs", icon: "audit" as const }]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex-1 w-full">
      {/* Top Banner */}
      <Tilt3DCard intensity={3} className="mb-5 sm:mb-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel border-indigo-500/35 rounded-2xl p-4 border-scan">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-md shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold font-display uppercase tracking-wider text-indigo-400">
                Admin &amp; Governance Console
              </div>
              <div className="text-sm font-bold font-display text-white truncate">
                Role: {user.role} • Administrator: {user.name}
              </div>
            </div>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center whitespace-nowrap text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-700 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Return to Learner Dashboard
          </Link>
        </div>
      </Tilt3DCard>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        <aside className="md:col-span-1">
          <SidebarNav items={navLinks} textSize="xs" />
        </aside>

        <section className="md:col-span-3 min-w-0 space-y-8">{children}</section>
      </div>
    </div>
  );
}
