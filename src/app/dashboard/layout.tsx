import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canViewFinancialAnalytics } from "@/lib/permissions/rbac";
import { ShieldCheck } from "lucide-react";
import { SignOutButton } from "./signout-button";
import { SidebarNav, SidebarNavItem } from "@/components/layout/sidebar-nav";
import { Tilt3DCard } from "@/components/ui/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/auth/signin");
  }

  const navItems: SidebarNavItem[] = [
    { href: "/dashboard", label: "Overview", icon: "overview", exact: true },
    { href: "/dashboard/learning", label: "My Learning", icon: "learning" },
    { href: "/dashboard/ai-plan", label: "My AI Plan & Meter", icon: "ai" },
    { href: "/dashboard/orders", label: "Orders & Receipts", icon: "orders" },
    { href: "/dashboard/refunds", label: "Refund Centre", icon: "refunds" },
    { href: "/dashboard/support", label: "Support Desk", icon: "support" },
    { href: "/dashboard/notifications", label: "Notifications", icon: "notifications" },
    { href: "/dashboard/profile", label: "Profile & Privacy", icon: "profile" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex-1 w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 md:gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="md:col-span-1 space-y-5">
          {/* User Profile Card */}
          <Tilt3DCard intensity={6} className="rounded-2xl">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold font-display text-lg text-white shrink-0 shadow-md shadow-indigo-600/30">
                  {user.name[0]?.toUpperCase() || "F"}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold font-display text-white truncate">
                    {user.name}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                    {user.role}
                  </span>
                </div>
              </div>

              {canAccessAdmin(user.role) && (
                <div className="mt-4 pt-4 border-t border-slate-800/80">
                  <Link
                    href={canViewFinancialAnalytics(user.role) ? "/admin" : "/admin/courses"}
                    className="w-full flex items-center justify-center px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/25 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                    Open Admin Console
                  </Link>
                </div>
              )}
            </div>
          </Tilt3DCard>

          <SidebarNav items={navItems} footer={<SignOutButton />} />
        </aside>

        {/* Main Content Area */}
        <section className="md:col-span-3 min-w-0 space-y-8">{children}</section>
      </div>
    </div>
  );
}
