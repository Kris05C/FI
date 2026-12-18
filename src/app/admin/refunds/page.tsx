import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canManageRefunds } from "@/lib/permissions/rbac";
import { formatPaise, formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { RotateCcw } from "lucide-react";
import { AdminRefundAction } from "./admin-refund-action";

export const dynamic = "force-dynamic";

export default async function AdminRefundsPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canManageRefunds(user.role)) {
    redirect("/admin/courses");
  }

  const refundRequests = await prisma.refundRequest.findMany({
    include: {
      user: true,
      order: {
        include: {
          items: true,
          payments: true,
        },
      },
      transactions: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const pendingRequests = refundRequests.filter(
    (r) => r.status === "requested" || r.status === "under_review"
  );

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Refund Review &amp; Determination Desk
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Triage, approve, or reject customer refund requests with full audit trail logging and provider API calls.
            </p>
          </div>
          <Badge variant={pendingRequests.length > 0 ? "warning" : "success"}>
            {pendingRequests.length} Pending Actions
          </Badge>
        </div>
      </ScrollReveal>

      {refundRequests.length === 0 ? (
        <ScrollReveal>
          <Card className="p-12 text-center space-y-4 glass-card">
            <RotateCcw className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold font-display text-white">No refund requests in queue</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              All customer orders are currently in good standing.
            </p>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="space-y-4">
          {refundRequests.map((req, idx) => {
            const item = req.order.items?.[0];
            const payment = req.order.payments?.[0];

            return (
              <ScrollReveal key={req.id} delay={idx * 60} direction="cinema">
                <Tilt3DCard intensity={3} className="rounded-2xl">
                  <Card className="p-6 glass-card">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-400">
                            {req.publicRefundId}
                          </span>
                          <Badge
                            variant={
                              req.status === "refunded"
                                ? "success"
                                : req.status === "rejected"
                                ? "danger"
                                : "warning"
                            }
                          >
                            {req.status}
                          </Badge>
                          <span className="text-xs text-slate-500 font-mono">
                            Order: {req.order.publicOrderId}
                          </span>
                        </div>

                        <h3 className="text-base font-semibold font-display text-white">
                          {item?.title || "Course Enrolment"}
                        </h3>

                        <div className="text-xs text-slate-400">
                          Learner: <span className="text-slate-200 font-medium">{req.user.name}</span> ({req.user.email}) • Requested {formatDateTime(req.createdAt)}
                        </div>

                        <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                          <div>
                            <strong>Reason:</strong> {req.reason}
                          </div>
                          {req.details && (
                            <div className="text-slate-400">
                              <strong>Details:</strong> {req.details}
                            </div>
                          )}
                          {req.reviewNotes && (
                            <div className="text-indigo-300 pt-1 border-t border-slate-800">
                              <strong>Admin Notes:</strong> {req.reviewNotes}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-end justify-between gap-4 shrink-0">
                        <div className="text-right">
                          <div className="text-2xl font-bold font-display text-white">
                            {formatPaise(req.amountPaise)}
                          </div>
                          <div className="text-xs text-slate-400">
                            Method: {payment?.paymentMethod || "UPI"} ({payment?.maskedReference || "•••• 4242"})
                          </div>
                        </div>

                        <AdminRefundAction refundRequest={req} />
                      </div>
                    </div>
                  </Card>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
