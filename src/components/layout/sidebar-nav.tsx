"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  Sparkles,
  Receipt,
  RotateCcw,
  Bell,
  LifeBuoy,
  BarChart3,
  BookOpen,
  FileCheck2,
  UserCog,
  CreditCard,
  Users,
} from "lucide-react";

const ICONS = {
  overview: LayoutDashboard,
  learning: GraduationCap,
  ai: Sparkles,
  orders: Receipt,
  refunds: RotateCcw,
  support: LifeBuoy,
  notifications: Bell,
  profile: UserCog,
  analytics: BarChart3,
  courses: BookOpen,
  plans: CreditCard,
  users: Users,
  audit: FileCheck2,
} as const;

export type SidebarIconName = keyof typeof ICONS;

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: SidebarIconName;
  exact?: boolean;
}

export function SidebarNav({
  items,
  textSize = "sm",
  footer,
}: {
  items: SidebarNavItem[];
  textSize?: "xs" | "sm";
  footer?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <nav className="glass-card rounded-2xl p-2 space-y-1">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              textSize === "xs" ? "text-xs" : "text-sm"
            } ${
              isActive
                ? "bg-indigo-600/20 text-white border border-indigo-500/35 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                : "text-slate-300 hover:text-white hover:bg-slate-800/70 hover:translate-x-0.5 border border-transparent"
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 transition-colors ${
                isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-300"
              }`}
            />
            <span className="truncate">{item.label}</span>
            {isActive && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.9)]" />
            )}
          </Link>
        );
      })}
      {footer && <div className="pt-2 border-t border-slate-800/80">{footer}</div>}
    </nav>
  );
}
