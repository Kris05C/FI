import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/motion";
import { MarkAllReadButton } from "./mark-read-button";
import {
  Bell,
  CheckCircle,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case "PURCHASE":
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case "REFUND_UPDATE":
        return <RotateCcw className="w-5 h-5 text-indigo-400" />;
      case "CANCELLATION":
        return <AlertCircle className="w-5 h-5 text-amber-400" />;
      default:
        return <Bell className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Notifications &amp; Activity
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Real-time alerts regarding your course enrolments, renewals, and refund state updates.
            </p>
          </div>
          <MarkAllReadButton unreadCount={unreadCount} />
        </div>
      </ScrollReveal>

      {notifications.length === 0 ? (
        <ScrollReveal>
          <Card className="p-12 text-center space-y-4 glass-card">
            <Bell className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold font-display text-white">No notifications</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              You are completely caught up! New alerts will appear here.
            </p>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="space-y-3">
          {notifications.map((n, idx) => (
            <ScrollReveal key={n.id} delay={idx * 40}>
              <Card
                className={`p-4 flex items-start space-x-4 glass-card ${
                  n.read ? "opacity-80" : "border-indigo-500/35 bg-indigo-950/20"
                }`}
              >
                <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 shrink-0 mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold font-display text-white">{n.title}</h4>
                      {!n.read && <Badge variant="brand" className="text-[10px]">New</Badge>}
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {formatDateTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {n.message}
                  </p>
                  {n.linkUrl && (
                    <div className="pt-1">
                      <Link
                        href={n.linkUrl}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        View Details →
                      </Link>
                    </div>
                  )}
                </div>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
