import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { formatPaise, formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import {
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RefundCenterPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const refundRequests = await prisma.refundRequest.findMany({
    where: { userId: user.id },
    include: {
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "requested":
        return <Badge variant="neutral">Requested</Badge>;
      case "under_review":
        return <Badge variant="warning">Under Review</Badge>;
      case "approved":
        return <Badge variant="brand">Approved</Badge>;
      case "processing":
        return <Badge variant="brand">Processing Settlement</Badge>;
      case "refunded":
        return <Badge variant="success">Refund Completed</Badge>;
      case "partially_refunded":
        return <Badge variant="warning">Partially Refunded</Badge>;
      case "rejected":
        return <Badge variant="danger">Request Rejected</Badge>;
      case "failed":
        return <Badge variant="danger">Provider Failed</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Refund Centre &amp; Status Tracking
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Track the end-to-end lifecycle of submitted refund requests with auditable status milestones.
            </p>
          </div>

          <Link href="/dashboard/orders">
            <Button size="sm" className="btn-primary-glow btn-shimmer">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Request New Refund from Orders
            </Button>
          </Link>
        </div>
      </ScrollReveal>

      {/* Policy Summary Card */}
      <ScrollReveal delay={60}>
        <div className="glass-card rounded-2xl p-6 text-xs text-slate-300 space-y-3">
          <div className="flex items-center space-x-2 text-sm font-semibold font-display text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>FI Financial Integrity &amp; Refund Lifecycle Policy</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Course refunds must be requested within the course&apos;s published refund window (default 14 days of purchase). Canceling a subscription stops future renewals while keeping access through the active period; subscription refund eligibility is governed by our published Refund Policy. Approved refunds are transmitted via provider APIs directly to your original payment method (bank/UPI settlement typically takes 2–5 business days).
          </p>
        </div>
      </ScrollReveal>

      {/* Refunds List */}
      {refundRequests.length === 0 ? (
        <ScrollReveal>
          <Card className="p-12 text-center space-y-4 glass-card">
            <RotateCcw className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold font-display text-white">No refund requests found</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              You do not have any active or past refund requests on file.
            </p>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="space-y-6">
          {refundRequests.map((req, idx) => {
            const item = req.order.items?.[0];
            const payment = req.order.payments?.[0];

            return (
              <ScrollReveal key={req.id} delay={idx * 80} direction="cinema">
                <Tilt3DCard intensity={4} className="rounded-2xl">
                  <Card className="p-6 space-y-6 glass-panel">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-bold text-indigo-400">
                            {req.publicRefundId}
                          </span>
                          {getStatusBadge(req.status)}
                          <span className="text-xs text-slate-500 font-mono">
                            (Order: {req.order.publicOrderId})
                          </span>
                        </div>
                        <h3 className="text-base font-semibold font-display text-white mt-1">
                          {item?.title || "Course Enrolment"}
                        </h3>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-bold font-display text-white">
                          {formatPaise(req.amountPaise)}
                        </div>
                        <div className="text-xs text-slate-400">
                          Original Payment: {payment?.paymentMethod || "UPI"} ({payment?.maskedReference || "•••• 4242"})
                        </div>
                      </div>
                    </div>

                    {/* Status Timeline Visualization */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                        <div className="text-slate-400 font-medium">1. Requested</div>
                        <div className="text-slate-200">{formatDateTime(req.createdAt)}</div>
                      </div>

                      <div
                        className={`p-3 rounded-xl border space-y-1 ${
                          ["under_review", "approved", "processing", "partially_refunded", "refunded", "failed"].includes(req.status)
                            ? "bg-slate-950 border-indigo-500/30 text-indigo-300"
                            : "bg-slate-950/40 border-slate-800/60 text-slate-500"
                        }`}
                      >
                        <div className="font-medium">2. Support Review</div>
                        <div>{req.reviewedAt ? formatDateTime(req.reviewedAt) : "In Queue"}</div>
                      </div>

                      <div
                        className={`p-3 rounded-xl border space-y-1 ${
                          ["approved", "processing", "partially_refunded", "refunded"].includes(req.status)
                            ? "bg-slate-950 border-emerald-500/30 text-emerald-300"
                            : req.status === "rejected" || req.status === "failed"
                            ? "bg-slate-950 border-rose-500/30 text-rose-300"
                            : "bg-slate-950/40 border-slate-800/60 text-slate-500"
                        }`}
                      >
                        <div className="font-medium">3. Admin Determination</div>
                        <div>
                          {req.status === "rejected"
                            ? "Rejected"
                            : req.status === "failed"
                            ? "Provider Failed"
                            : req.reviewedByUserId
                            ? "Approved"
                            : "Pending"}
                        </div>
                      </div>

                      <div
                        className={`p-3 rounded-xl border space-y-1 ${
                          req.status === "refunded"
                            ? "bg-slate-950 border-emerald-500/40 text-emerald-300"
                            : req.status === "partially_refunded"
                            ? "bg-slate-950 border-amber-500/40 text-amber-300"
                            : req.status === "failed"
                            ? "bg-slate-950 border-rose-500/30 text-rose-300"
                            : "bg-slate-950/40 border-slate-800/60 text-slate-500"
                        }`}
                      >
                        <div className="font-medium">4. Provider Settlement</div>
                        <div>
                          {req.status === "refunded"
                            ? "Settled to Bank/UPI"
                            : req.status === "partially_refunded"
                            ? "Partially Settled"
                            : req.status === "failed"
                            ? "Settlement Failed"
                            : "Awaiting Settlement"}
                        </div>
                      </div>
                    </div>

                    {/* Details & Notes */}
                    <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 text-xs space-y-2">
                      <div className="text-slate-400">
                        <strong>Reason Stated:</strong> {req.reason}
                      </div>
                      {req.details && (
                        <div className="text-slate-400">
                          <strong>Customer Notes:</strong> {req.details}
                        </div>
                      )}
                      {req.reviewNotes && (
                        <div className="text-indigo-300 pt-1 border-t border-slate-800">
                          <strong>Support Response:</strong> {req.reviewNotes}
                        </div>
                      )}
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
