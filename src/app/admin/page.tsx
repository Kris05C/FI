import React from "react";
import { prisma } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const orders = await prisma.order.findMany({
    include: {
      items: true,
      payments: true,
      refundRequests: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const liveOrders = orders.filter((o) => !o.isDemo);
  const demoOrders = orders.filter((o) => o.isDemo);

  const totalGrossPaise = orders.reduce((sum, o) => sum + o.grossAmountPaise, 0);
  const totalTaxPaise = orders.reduce((sum, o) => sum + o.taxAmountPaise, 0);
  const totalRefundedPaise = orders.reduce((sum, o) => sum + o.refundedAmountPaise, 0);

  // Typical payment gateway fee: ~2%
  const estimatedProviderFeesPaise = Math.round(totalGrossPaise * 0.02);

  // Net Proceeds = Gross - Taxes - Provider Fees - Settled Refunds
  const netProceedsPaise =
    totalGrossPaise - totalTaxPaise - estimatedProviderFeesPaise - totalRefundedPaise;

  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const refundedCount = orders.filter(
    (o) => o.status === "REFUNDED" || o.status === "PARTIALLY_REFUNDED"
  ).length;

  return (
    <div className="space-y-8">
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

      {demoOrders.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center space-x-3 text-xs text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <strong>Sandbox Demarcation:</strong> {demoOrders.length} order(s) in this view are synthetic sandbox records tagged <code>DEMO</code> ({liveOrders.length} live).
          </div>
        </div>
      )}

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border-indigo-500/30">
          <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
            <span>Gross Sales</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black font-display text-white mt-2">
            {formatPaise(totalGrossPaise)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {orders.length} Total orders ({completedCount} settled)
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
            <span>Taxes (18% GST Reserve)</span>
            <Percent className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black font-display text-white mt-2">
            {formatPaise(totalTaxPaise)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Mandatory tax compliance reserve
          </div>
        </Card>

        <Card className="p-5 border-rose-500/20">
          <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
            <span>Settled Customer Refunds</span>
            <RotateCcw className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black font-display text-rose-400 mt-2">
            -{formatPaise(totalRefundedPaise)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {refundedCount} Refunded orders
          </div>
        </Card>

        <Card className="p-5 border-emerald-500/30">
          <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
            <span>Net Retained Proceeds</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-display text-emerald-400 mt-2">
            {formatPaise(netProceedsPaise)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Excl. ~2% est. fee ({formatPaise(estimatedProviderFeesPaise)})
          </div>
        </Card>
      </div>

      {/* Ledger Table */}
      <Card>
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
            <table className="w-full text-left text-xs text-slate-300">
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
                    <tr key={o.id} className="hover:bg-slate-850/40">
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
    </div>
  );
}
