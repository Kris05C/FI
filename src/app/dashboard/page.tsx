import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { formatPaise } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Sparkles,
  Receipt,
  RotateCcw,
  ArrowRight,
  Clock,
  Play,
  CheckCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const enrolments = await prisma.enrolment.findMany({
    where: { userId: user.id },
    include: {
      course: true,
      progress: true,
    },
    orderBy: { enrolledAt: "desc" },
  });

  const subscription = await prisma.subscription.findFirst({
    where: { userId: user.id, status: "ACTIVE" },
    include: {
      plan: true,
      usageRecords: true,
    },
  });

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  const refunds = await prisma.refundRequest.findMany({
    where: { userId: user.id },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  const unitsUsed = subscription
    ? subscription.usageRecords.reduce((acc, r) => acc + r.unitsConsumed, 0)
    : 0;
  const quotaLimit = subscription ? subscription.plan.monthlyQuotaUnits : 100;
  const quotaPercent = Math.min(100, Math.round((unitsUsed / quotaLimit) * 100));

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <div className="bg-gradient-to-r from-indigo-900/40 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user.name}!
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Your FI engineering learning dashboard and AI assistant workspace.
            </p>
          </div>
          <Link href="/courses">
            <Button size="sm">Explore More Courses</Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Enrolled Courses</span>
            <GraduationCap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">
            {enrolments.length}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active AI Plan</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-white mt-2 truncate">
            {subscription ? subscription.plan.name : "Free Explorer"}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {unitsUsed} / {quotaLimit} units used
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Orders Placed</span>
            <Receipt className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">
            {orders.length}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Refund Requests</span>
            <RotateCcw className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">
            {refunds.length}
          </div>
        </Card>
      </div>

      {/* Continue Learning Feature Card */}
      {enrolments.length > 0 && (
        <Card className="border-indigo-500/30 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase font-bold tracking-wider text-indigo-400">
                Continue Learning
              </span>
              <span className="text-xs text-slate-400">
                {enrolments[0].progressRate}% Complete
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">
              {enrolments[0].course.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-1">
              {enrolments[0].course.subtitle}
            </p>

            {/* Progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, enrolments[0].progressRate)}%` }}
              />
            </div>

            <div className="mt-6 flex justify-between items-center">
              <span className="text-xs text-slate-400">
                Enrolled on {new Date(enrolments[0].enrolledAt).toLocaleDateString()}
              </span>
              <Link href={`/dashboard/learning/${enrolments[0].courseId}`}>
                <Button size="sm">
                  Resume Lesson Player
                  <Play className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Notifications & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500">No new notifications.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs space-y-1"
                >
                  <div className="font-semibold text-slate-200">{n.title}</div>
                  <div className="text-slate-400">{n.message}</div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* AI Meter Quick View */}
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
                className={`h-3 rounded-full transition-all duration-500 ${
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
