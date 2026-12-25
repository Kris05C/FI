import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canManageOrders } from "@/lib/permissions/rbac";
import { formatPaise, formatDateTime } from "@/lib/formatters";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/motion";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canManageOrders(user.role)) {
    redirect("/admin/courses");
  }

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: true,
      payments: true,
      refundRequests: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Orders &amp; Transactions Master Record
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Complete ledger of captured orders, payment signatures, and tax allocations.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={70} direction="cinema">
        <Card className="glass-panel">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs text-slate-300">
                <thead className="bg-slate-950/90 uppercase text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Gross (Paise)</th>
                    <th className="py-3 px-4">Payment Method</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {orders.map((o) => {
                    const payment = o.payments[0];
                    const item = o.items[0];

                    return (
                      <tr key={o.id} className="hover:bg-slate-850/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">
                          {o.publicOrderId}
                        </td>
                        <td className="py-3 px-4 font-sans text-slate-300">
                          {o.user.name} ({o.user.email})
                        </td>
                        <td className="py-3 px-4 font-sans text-slate-300">
                          {item?.title || "Course"}
                        </td>
                        <td className="py-3 px-4 font-bold text-white">
                          {formatPaise(o.grossAmountPaise)}
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {payment?.paymentMethod || "UPI"} ({payment?.maskedReference || "•••• 4242"})
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-sans">
                          {formatDateTime(o.createdAt)}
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
