"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPaise, formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ReceiptCard, ReceiptData } from "@/components/ui/receipt-card";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import {
  Receipt,
  FileText,
  RotateCcw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export function OrdersView({ orders }: { orders: any[] }) {
  const router = useRouter();
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);
  const [refundOrder, setRefundOrder] = useState<any | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refundDetails, setRefundDetails] = useState("");
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSuccess, setRefundSuccess] = useState<string | null>(null);

  const handleOpenReceipt = (order: any) => {
    const payment = order.payments?.[0];
    const item = order.items?.[0];

    const data: ReceiptData = {
      orderId: order.publicOrderId,
      itemTitle: item?.title || "Technology Course",
      itemType: order.itemType,
      grossAmountPaise: order.grossAmountPaise,
      taxAmountPaise: order.taxAmountPaise,
      netAmountPaise: order.netAmountPaise,
      refundedAmountPaise: order.refundedAmountPaise,
      status: order.status,
      paymentMethod: payment?.paymentMethod || "UPI",
      maskedReference: payment?.maskedReference || "•••• 4242",
      createdAt: order.createdAt,
      isDemo: Boolean(order.isDemo),
    };

    setSelectedReceipt(data);
  };

  const handleDownloadReceipt = () => {
    window.print();
  };

  const handleSubmitRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrder || !refundReason) return;

    setSubmittingRefund(true);
    setRefundError(null);

    try {
      const res = await fetch("/api/refunds/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: refundOrder.id,
          reason: refundReason,
          details: refundDetails,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit refund");
      }

      setRefundSuccess(data.refundRequest.publicRefundId);
      router.refresh();
    } catch (err: unknown) {
      setRefundError(err instanceof Error ? err.message : "Failed to submit refund");
    } finally {
      setSubmittingRefund(false);
    }
  };

  const refundReasons = [
    "Accidental duplicate purchase",
    "Course content not matching syllabus",
    "Technical issues / platform incompatibility",
    "Unable to proceed with course schedule",
    "Other reasons (explained below)",
  ];

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Orders &amp; Payment Receipts
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review historical purchases, inspect verified receipts with masked payment references, or initiate refund requests.
          </p>
        </div>
      </ScrollReveal>

      {orders.length === 0 ? (
        <ScrollReveal>
          <Card className="p-12 text-center space-y-4 glass-card">
            <Receipt className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold font-display text-white">No orders recorded yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              When you purchase courses or subscribe to AI plans, your receipts and order histories will be available here.
            </p>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="space-y-4">
          {orders.map((order, idx) => {
            const item = order.items?.[0];
            const payment = order.payments?.[0];
            const hasActiveRefund = order.refundRequests?.length > 0;
            const canRequestRefund =
              order.status === "COMPLETED" && !hasActiveRefund;

            return (
              <ScrollReveal key={order.id} delay={idx * 60} direction="cinema">
                <Tilt3DCard intensity={4} className="rounded-2xl">
                  <Card className="p-6 glass-card">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-slate-300">
                            {order.publicOrderId}
                          </span>
                          <Badge
                            variant={
                              order.status === "COMPLETED"
                                ? "success"
                                : order.status === "REFUNDED"
                                ? "brand"
                                : "warning"
                            }
                          >
                            {order.status}
                          </Badge>
                          {order.isDemo && (
                            <Badge variant="warning" className="text-[10px]">
                              DEMO
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-base font-semibold font-display text-white">
                          {item?.title || "FI Learning Enrolment"}
                        </h3>
                        <div className="text-xs text-slate-400">
                          Paid on {formatDateTime(order.createdAt)} via {payment?.paymentMethod || "UPI"} ({payment?.maskedReference || "•••• 4242"})
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right mr-2">
                          <div className="text-lg font-bold font-display text-white">
                            {formatPaise(order.grossAmountPaise)}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Includes 18% GST ({formatPaise(order.taxAmountPaise)})
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenReceipt(order)}
                        >
                          <FileText className="w-3.5 h-3.5 mr-1" />
                          View Receipt
                        </Button>

                        {canRequestRefund && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setRefundOrder(order);
                              setRefundReason(refundReasons[0]);
                              setRefundDetails("");
                              setRefundError(null);
                              setRefundSuccess(null);
                            }}
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />
                            Request Refund
                          </Button>
                        )}

                        {hasActiveRefund && (
                          <Badge variant="brand" className="text-xs py-1">
                            Refund: {order.refundRequests[0].status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <Modal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title="Payment Invoice & Transaction Record"
        >
          <div className="space-y-4">
            <ReceiptCard
              receipt={selectedReceipt}
              onDownload={handleDownloadReceipt}
            />
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedReceipt(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Request Refund Modal */}
      {refundOrder && (
        <Modal
          isOpen={Boolean(refundOrder)}
          onClose={() => setRefundOrder(null)}
          title={refundSuccess ? "Refund Submitted" : "Request Order Refund"}
          description={
            refundSuccess
              ? "Your request has entered our auditable review lifecycle."
              : `Order: ${refundOrder.publicOrderId} • Amount: ${formatPaise(
                  refundOrder.grossAmountPaise
                )}`
          }
        >
          {refundSuccess ? (
            <div className="space-y-4 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Request Received</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Ticket reference: <span className="font-mono text-indigo-400 font-bold">{refundSuccess}</span>
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  Our team reviews refund requests against the 14-day policy. Once approved by our team, settlement occurs via the original payment source.
                </p>
              </div>
              <div className="pt-2">
                <Button
                  className="w-full"
                  onClick={() => {
                    setRefundOrder(null);
                    router.push("/dashboard/refunds");
                  }}
                >
                  Track in Refund Centre
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitRefund} className="space-y-4">
              {refundError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                  <span>{refundError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Reason for Refund
                </label>
                <select
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {refundReasons.map((r, i) => (
                    <option key={i} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Additional Details / Feedback (Optional)
                </label>
                <textarea
                  rows={3}
                  value={refundDetails}
                  onChange={(e) => setRefundDetails(e.target.value)}
                  placeholder="Provide any additional context to assist our support review..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
                <div className="font-semibold text-slate-300">Policy Eligibility Notice:</div>
                <p>• Course refunds must be requested within 14 days of purchase.</p>
                <p>• Upon approved settlement, funds are reversed to the original payment source.</p>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRefundOrder(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  loading={submittingRefund}
                >
                  Submit Refund Request
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
