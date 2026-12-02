"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { CheckCircle2, XCircle, AlertCircle, ShieldAlert } from "lucide-react";

export function AdminRefundAction({
  refundRequest,
}: {
  refundRequest: any;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [reviewNotes, setReviewNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPending =
    refundRequest.status === "requested" ||
    refundRequest.status === "under_review";

  const handleOpenAction = (type: "APPROVE" | "REJECT") => {
    setActionType(type);
    setReviewNotes(
      type === "APPROVE"
        ? "Approved by Admin. Reversal dispatched to payment provider."
        : "Rejected: Does not meet 14-day refund window or completed usage rules."
    );
    setError(null);
    setModalOpen(true);
  };

  const handleSubmitAction = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/refunds/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refundRequestId: refundRequest.id,
          action: actionType,
          reviewNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to execute refund action");
      }

      setModalOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isPending) {
    return (
      <span className="text-xs text-slate-500 font-medium">
        Review Completed
      </span>
    );
  }

  return (
    <>
      <div className="flex items-center space-x-2">
        <Button
          variant="primary"
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-500"
          onClick={() => handleOpenAction("APPROVE")}
        >
          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
          Approve
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
          onClick={() => handleOpenAction("REJECT")}
        >
          <XCircle className="w-3.5 h-3.5 mr-1" />
          Reject
        </Button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!loading) setModalOpen(false);
        }}
        title={
          actionType === "APPROVE"
            ? `Approve Refund: ${refundRequest.publicRefundId}`
            : `Reject Refund: ${refundRequest.publicRefundId}`
        }
        description={`Order: ${refundRequest.order.publicOrderId} • Amount: ${formatPaise(
          refundRequest.amountPaise
        )}`}
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center">
              <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
            <div>
              <strong>Customer Reason:</strong> {refundRequest.reason}
            </div>
            {refundRequest.details && (
              <div className="text-slate-400">
                <strong>Notes:</strong> {refundRequest.details}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Admin Determination Notes / Audit Rationale
            </label>
            <textarea
              rows={3}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300 flex items-start space-x-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              This action generates an immutable audit record and updates the learner&apos;s order status to{" "}
              {actionType === "APPROVE" ? "REFUNDED" : "REJECTED"}.
            </span>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant={actionType === "APPROVE" ? "primary" : "danger"}
              size="sm"
              loading={loading}
              onClick={handleSubmitAction}
            >
              Confirm & Execute {actionType}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
