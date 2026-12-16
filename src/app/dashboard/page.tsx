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
  const now = new Date();
  const quotaPeriodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [
    enrolmentCount,
    latestEnrolment,
    subscription,
    orderCount,
    refundCount,
    notifications,
    usageBySubscription,
  ] = await Promise.all([
    prisma.enrolment.count({
      where: { userId: user.id },
    }),
    prisma.enrolment.findFirst({
      where: { userId: user.id },
      orderBy: { enrolledAt: "desc" },
      select: {
        courseId: true,
        enrolledAt: true,
        progressRate: true,
        course: { select: { title: true, subtitle: true } },
      },
    }),
    prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        currentPeriodStart: { lte: now },
        currentPeriodEnd: { gt: now },
      },
      select: {
        id: true,
        plan: { select: { name: true, monthlyQuotaUnits: true } },
      },
    }),
    prisma.order.count({
      where: { userId: user.id },
    }),
    prisma.refundRequest.count({
      where: { userId: user.id },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.usageRecord.groupBy({
      by: ["subscriptionId"],
      where: { userId: user.id, timestamp: { gte: quotaPeriodStart } },
      _sum: { unitsConsumed: true },
    }),
  ]);

  const usageForSubscription = usageBySubscription.find(
    (usage) => usage.subscriptionId === (subscription?.id ?? null),
  );
  const unitsUsed = usageForSubscription?._sum.unitsConsumed ?? 0;
  const quotaLimit = subscription ? subscription.plan.monthlyQuotaUnits : 100;
  const quotaPercent = Math.min(100, Math.round((unitsUsed / quotaLimit) * 100));

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <ScrollReveal direction="cinema">
        <Tilt3DCard intensity={4} className="rounded-2xl">
          <div className="bg-gradient-to-r from-indigo-900/45 via-slate-900/90 to-slate-950 border border-indigo-500/25 rounded-2xl p-6 sm:p-8 relative overflow-hidden border-scan">
            <div className="hero-glow opacity-55" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
                  Welcome back, <span className="gradient-text">{user.name}</span>!
                </h1>
                <p className="text-sm text-slate-300 mt-1">
                  Your Fi engineering learning dashboard and AI assistant workspace.
                </p>
              </div>
              <Link href="/courses">
                <Button size="sm" className="btn-primary-glow btn-shimmer">
                  Explore More Courses
                </Button>
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </ScrollReveal>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Enrolled Courses",
            val: enrolmentCount,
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
            val: orderCount,
            sub: null,
            icon: Receipt,
            color: "text-emerald-400",
          },
          {
            label: "Refund Requests",
            val: refundCount,
            sub: null,
            icon: RotateCcw,
            color: "text-rose-400",
          },
        ].map((m, idx) => (
          <ScrollReveal key={m.label} delay={idx * 70} direction="cinema">
            <Tilt3DCard intensity={7} className="h-full rounded-2xl">
              <Card className="p-4 h-full glass-card">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{m.label}</span>
                  <m.icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className="text-xl sm:text-2xl font-bold font-display text-white mt-2 truncate">
                  {m.val}
                </div>
                {m.sub && (
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono">{m.sub}</div>
                )}
              </Card>
            </Tilt3DCard>
          </ScrollReveal>
        ))}
      </div>

      {/* Continue Learning Feature Card */}
      {latestEnrolment && (
        <ScrollReveal delay={100} direction="cinema">
          <Tilt3DCard intensity={4} className="rounded-2xl">
            <Card className="border-indigo-500/30 overflow-hidden glass-panel">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase font-bold tracking-wider text-indigo-400">
                    Continue Learning
                  </span>
                  <span className="text-xs text-slate-300 font-mono">
                    {latestEnrolment.progressRate}% Complete
                  </span>
                </div>

                <h3 className="text-xl font-bold font-display text-white">
                  {latestEnrolment.course.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                  {latestEnrolment.course.subtitle}
                </p>

                <div className="w-full bg-slate-800 rounded-full h-2.5 mt-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2.5 rounded-full transition-all duration-500 progress-bar-animated"
                    style={{ width: `${Math.max(5, latestEnrolment.progressRate)}%` }}
                  />
                </div>

                <div className="mt-6 flex flex-wrap justify-between items-center gap-3">
                  <span className="text-xs text-slate-400">
                    Enrolled on {new Date(latestEnrolment.enrolledAt).toLocaleDateString()}
                  </span>
                  <Link href={`/dashboard/learning/${latestEnrolment.courseId}`}>
                    <Button size="sm" className="btn-primary-glow btn-shimmer">
                      Resume Lesson Player
                      <Play className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </Tilt3DCard>
        </ScrollReveal>
      )}

      {/* Notifications & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ScrollReveal delay={140} direction="cinema">
          <Tilt3DCard intensity={4} className="h-full rounded-2xl">
            <Card className="h-full glass-card">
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
                      className={`p-3 rounded-xl border text-xs space-y-1 transition-colors ${
                        n.read
                          ? "bg-slate-950/40 border-slate-800/60"
                          : "bg-indigo-950/25 border-indigo-500/30"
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
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delay={180} direction="cinema">
          <Tilt3DCard intensity={4} className="h-full rounded-2xl">
            <Card className="h-full glass-card">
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
                      quotaPercent > 80 ? "bg-amber-500" : "bg-gradient-to-r from-indigo-500 to-violet-400"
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
          </Tilt3DCard>
        </ScrollReveal>
      </div>
    </div>
  );
}
