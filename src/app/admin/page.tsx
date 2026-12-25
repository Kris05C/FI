import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canViewFinancialAnalytics } from "@/lib/permissions/rbac";
import { formatPaise } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import {
  TrendingUp,
  RotateCcw,
  ShieldCheck,
  Percent,
  Download,
  AlertTriangle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canViewFinancialAnalytics(user.role)) {
    redirect("/admin/courses");
  }

  const orders = await prisma.order.findMany({
    include: {
      items: true,
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const liveOrders = orders.filter((o) => !o.isDemo);
  const demoOrders = orders.filter((o) => o.isDemo);
  const settledLiveOrders = liveOrders.filter((o) =>
    ["COMPLETED", "PARTIALLY_REFUNDED", "REFUNDED"].includes(o.status)
  );
  const pendingOrFailedCount = liveOrders.length - settledLiveOrders.length;

  const totalGrossPaise = settledLiveOrders.reduce((sum, o) => sum + o.grossAmountPaise, 0);
  const totalTaxPaise = settledLiveOrders.reduce((sum, o) => sum + o.taxAmountPaise, 0);
  const totalRefundedPaise = settledLiveOrders.reduce((sum, o) => sum + o.refundedAmountPaise, 0);

  const estimatedProviderFeesPaise = Math.round(totalGrossPaise * 0.02);
  const netProceedsPaise =
    totalGrossPaise - totalTaxPaise - estimatedProviderFeesPaise - totalRefundedPaise;

  const completedCount = settledLiveOrders.filter((o) => o.status === "COMPLETED").length;
  const refundedCount = settledLiveOrders.filter(
    (o) => o.status === "REFUNDED" || o.status === "PARTIALLY_REFUNDED"
  ).length;

  return (
    <div className="space-y-8">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Financial Analytics &amp; Reconciliation
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Strict paise-precision arithmetic separating gross revenue, GST taxes, estimated provider fees, and settled customer refunds.
            </p>
          </div>

          <a href="/api/admin/analytics/export" download>
            <Button variant="outline" size="sm">
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export Sanitized CSV
            </Button>
          </a>
        </div>
      </ScrollReveal>

      {demoOrders.length > 0 && (
        <ScrollReveal>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center space-x-3 text-xs text-amber-300">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div>
              <strong>Sandbox Demarcation:</strong> {demoOrders.length} order(s) in this view are synthetic sandbox records tagged <code>DEMO</code> ({liveOrders.length} live).
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Gross Sales (Live)",
            val: formatPaise(totalGrossPaise),
            sub: `${settledLiveOrders.length} settled (${completedCount} active, ${pendingOrFailedCount} pending/failed)`,
            icon: TrendingUp,
            color: "text-indigo-400",
            border: "border-indigo-500/30",
            valColor: "text-white",
          },
          {
            label: "Taxes (18% GST Reserve)",
            val: formatPaise(totalTaxPaise),
            sub: "Mandatory tax compliance reserve",
            icon: Percent,
            color: "text-slate-400",
            border: "",
            valColor: "text-white",
          },
          {
            label: "Settled Customer Refunds",
            val: `-${formatPaise(totalRefundedPaise)}`,
            sub: `${refundedCount} Refunded orders`,
            icon: RotateCcw,
            color: "text-rose-400",
            border: "border-rose-500/20",
            valColor: "text-rose-400",
          },
          {
            label: "Net Retained Proceeds",
            val: formatPaise(netProceedsPaise),
            sub: `Excl. ~2% est. fee (${formatPaise(estimatedProviderFeesPaise)})`,
            icon: ShieldCheck,
            color: "text-emerald-400",
            border: "border-emerald-500/30",
            valColor: "text-emerald-400",
          },
        ].map((m, idx) => (
          <ScrollReveal key={m.label} delay={idx * 70} direction="cinema">
            <Tilt3DCard intensity={6} className="h-full rounded-2xl">
              <Card className={`p-5 h-full glass-card ${m.border}`}>
                <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                  <span>{m.label}</span>
                  <m.icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className={`text-2xl font-black font-display mt-2 ${m.valColor}`}>
                  {m.val}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{m.sub}</div>
              </Card>
            </Tilt3DCard>
          </ScrollReveal>
        ))}
      </div>

      {/* Ledger Table */}
      <ScrollReveal delay={140} direction="cinema">
        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Order Ledger &amp; Tax Reconciliation</CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Individual transaction receipts calculated with paise accuracy.
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 uppercase text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Method / Masked Ref</th>
                    <th className="py-3 px-4">Gross (Paise)</th>
                    <th className="py-3 px-4">GST (18%)</th>
                    <th className="py-3 px-4">Refunded</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {orders.map((o) => {
                    const payment = o.payments[0];
                    const item = o.items[0];

                    return (
                      <tr key={o.id} className="hover:bg-slate-850/60 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">
                          <div className="flex items-center gap-2">
                            <span>{o.publicOrderId}</span>
                            {o.isDemo && (
                              <Badge variant="warning" className="font-sans text-[9px]">
                                DEMO
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-sans max-w-[160px] truncate text-slate-300">
                          {item?.title || "Course"}
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {payment?.paymentMethod || "UPI"} ({payment?.maskedReference || "•••• 4242"})
                        </td>
                        <td className="py-3 px-4 font-bold text-white">
                          {formatPaise(o.grossAmountPaise)}
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {formatPaise(o.taxAmountPaise)}
                        </td>
                        <td className="py-3 px-4 text-rose-400">
                          {o.refundedAmountPaise > 0
                            ? `-${formatPaise(o.refundedAmountPaise)}`
                            : "₹0"}
                        </td>
                        <td className="py-3 px-4 font-sans">
                          <Badge
                            variant={
                              o.status === "COMPLETED"
                                ? "success"
                                : o.status === "REFUNDED"
                                ? "brand"
                                : "warning"
                            }
                          >
                            {o.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
