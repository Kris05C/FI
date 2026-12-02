import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tilt3DCard, ScrollReveal } from "@/components/ui/motion";
import {
  GraduationCap,
  Sparkles,
  Receipt,
  RotateCcw,
  ArrowRight,
  Play,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const [enrolments, subscription, orders, refunds, notifications, freeUsage] =
    await Promise.all([
      prisma.enrolment.findMany({
        where: { userId: user.id },
        include: { course: true, progress: true },
        orderBy: { enrolledAt: "desc" },
      }),
      prisma.subscription.findFirst({
        where: { userId: user.id, status: "ACTIVE" },
        include: { plan: true, usageRecords: true },
      }),
      prisma.order.findMany({
        where: { userId: user.id },
        take: 3,
        orderBy: { createdAt: "desc" },
      }),
      prisma.refundRequest.findMany({
        where: { userId: user.id },
        take: 3,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        take: 4,
        orderBy: { createdAt: "desc" },
      }),
      prisma.usageRecord.aggregate({
        where: { userId: user.id, subscriptionId: null },
        _sum: { unitsConsumed: true },
      }),
    ]);

  const unitsUsed = subscription
    ? subscription.usageRecords.reduce((acc, r) => acc + r.unitsConsumed, 0)
    : freeUsage._sum.unitsConsumed || 0;
  const quotaLimit = subscription ? subscription.plan.monthlyQuotaUnits : 100;
  const quotaPercent = Math.min(100, Math.round((unitsUsed / quotaLimit) * 100));

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <ScrollReveal>
        <div className="bg-gradient-to-r from-indigo-900/40 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="hero-glow opacity-40" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
                Welcome back, {user.name}!
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                Your Fi engineering learning dashboard and AI assistant workspace.
              </p>
            </div>
            <Link href="/courses">
              <Button size="sm" className="btn-primary-glow">
                Explore More Courses
              </Button>
            </Link>
          </div>
        </div>
      </ScrollReveal>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Enrolled Courses",
            val: enrolments.length,
            sub: null,
            icon: GraduationCap,
            color: "text-indigo-400",
          },
          {
            label: "Active AI Plan",
            val: subscription ? subscription.plan.name : "Free Explorer",
            sub: `${unitsUsed} / ${quotaLimit} units used`,
            icon: Sparkles,
            color: "text-amber-400",
          },
          {
            label: "Orders Placed",
            val: orders.length,
            sub: null,
            icon: Receipt,
            color: "text-emerald-400",
          },
          {
            label: "Refund Requests",
            val: refunds.length,
            sub: null,
            icon: RotateCcw,
            color: "text-rose-400",
          },
        ].map((m, idx) => (
          <ScrollReveal key={m.label} delay={idx * 70}>
            <Tilt3DCard intensity={6} className="h-full">
              <Card className="p-4 h-full glass-card">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{m.label}</span>
                  <m.icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className="text-xl sm:text-2xl font-bold font-display text-white mt-2 truncate">
                  {m.val}
                </div>
                {m.sub && (
                  <div className="text-[11px] text-slate-400 mt-0.5">{m.sub}</div>
                )}
              </Card>
            </Tilt3DCard>
          </ScrollReveal>
        ))}
      </div>

      {/* Continue Learning Feature Card */}
      {enrolments.length > 0 && (
        <ScrollReveal delay={100}>
          <Card className="border-indigo-500/30 overflow-hidden glass-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase font-bold tracking-wider text-indigo-400">
                  Continue Learning
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {enrolments[0].progressRate}% Complete
                </span>
              </div>

              <h3 className="text-xl font-bold font-display text-white">
                {enrolments[0].course.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                {enrolments[0].course.subtitle}
              </p>

              <div className="w-full bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
                <div
                  className="bg-indigo-500 h-2 rounded-full transition-all duration-500 progress-bar-animated"
                  style={{ width: `${Math.max(5, enrolments[0].progressRate)}%` }}
                />
              </div>

              <div className="mt-6 flex flex-wrap justify-between items-center gap-3">
                <span className="text-xs text-slate-400">
                  Enrolled on {new Date(enrolments[0].enrolledAt).toLocaleDateString()}
                </span>
                <Link href={`/dashboard/learning/${enrolments[0].courseId}`}>
                  <Button size="sm" className="btn-shimmer">
                    Resume Lesson Player
                    <Play className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </ScrollReveal>
      )}

      {/* Notifications & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Notifications</CardTitle>
            <Link href="/dashboard/notifications" className="text-xs text-indigo-400 hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500">No new notifications.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    n.read
                      ? "bg-slate-950/40 border-slate-800/60"
                      : "bg-indigo-950/20 border-indigo-500/25"
                  }`}
                >
                  <div className="font-semibold text-slate-200 flex items-center justify-between">
                    <span>{n.title}</span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-400" />}
                  </div>
                  <div className="text-slate-400">{n.message}</div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Quota Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Monthly Usage:</span>
              <span className="font-mono font-bold text-white">
                {unitsUsed} / {quotaLimit} units ({quotaPercent}%)
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className={`h-3 rounded-full transition-all duration-500 progress-bar-animated ${
                  quotaPercent > 80 ? "bg-amber-500" : "bg-indigo-500"
                }`}
                style={{ width: `${Math.max(5, quotaPercent)}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              Meter resets automatically on the next billing date. Server-side limits protect against overages.
            </p>

            <Link href="/dashboard/ai-plan" className="block pt-2">
              <Button variant="outline" size="sm" className="w-full justify-center">
                Launch Code Companion
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
