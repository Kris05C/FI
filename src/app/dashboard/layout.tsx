import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { ShieldCheck } from "lucide-react";
import { SignOutButton } from "./signout-button";
import { SidebarNav, SidebarNavItem } from "@/components/layout/sidebar-nav";

export const dynamic = "force-dynamic";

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="md:col-span-1 space-y-6">
          {/* User Profile Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center font-bold font-display text-lg text-white shrink-0">
                {user.name[0]?.toUpperCase() || "F"}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold font-display text-white truncate">
                  {user.name}
                </h3>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
                <span className="inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
                  {user.role}
                </span>
              </div>
            </div>

            {user.role === "ADMIN" && (
              <div className="mt-4 pt-4 border-t border-slate-800">
                <Link
                  href="/admin"
                  className="w-full flex items-center justify-center px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                  Open Admin Console
                </Link>
              </div>
            )}
          </div>

          <SidebarNav items={navItems} footer={<SignOutButton />} />
        </aside>

        {/* Main Content Area */}
        <section className="md:col-span-3 min-w-0 space-y-8">{children}</section>
      </div>
    </div>
  );
}
