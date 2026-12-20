"use client";

import React from "react";
import { formatPaise, formatDateTime } from "@/lib/formatters";
import { BRAND_CONFIG } from "@/config/brand";
import { Badge } from "./badge";
import { Button } from "./button";
import { CheckCircle2, Clock, AlertCircle, Download, HelpCircle, ShieldCheck } from "lucide-react";

export interface ReceiptData {
  orderId: string;
  itemTitle: string;
  itemType: "COURSE" | "PLAN_SUBSCRIPTION";
  grossAmountPaise: number;
  taxAmountPaise: number;
  netAmountPaise: number;
  refundedAmountPaise?: number;
  status: "COMPLETED" | "PENDING" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  paymentMethod: string;
  maskedReference: string;
  createdAt: Date | string;
  isDemo?: boolean;
}

export function ReceiptCard({
  receipt,
  onDownload,
  onHelp,
}: {
  receipt: ReceiptData;
  onDownload?: () => void;
  onHelp?: () => void;
}) {
  const isRefunded = receipt.status === "REFUNDED" || receipt.status === "PARTIALLY_REFUNDED";

  const getStatusBadge = () => {
    switch (receipt.status) {
      case "COMPLETED":
        return <Badge variant="success">Payment Completed</Badge>;
      case "REFUNDED":
        return <Badge variant="brand">Refunded</Badge>;
      case "PARTIALLY_REFUNDED":
        return <Badge variant="warning">Partially Refunded</Badge>;
      case "PENDING":
        return <Badge variant="warning">Pending Verification</Badge>;
      case "FAILED":
        return <Badge variant="danger">Payment Failed</Badge>;
      default:
        return <Badge variant="neutral">{receipt.status}</Badge>;
    }
  };

  return (
    <div className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl shadow-xl overflow-hidden max-w-xl mx-auto">
      {receipt.isDemo && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-center text-[11px] font-semibold text-amber-400 tracking-wider">
          DEMO — NOT A REAL TRANSACTION
        </div>
      )}
      {/* Top Header */}
      <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/30">
            FI
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
              Official Tax Invoice & Receipt
            </span>
            <h4 className="text-sm font-semibold text-slate-200">
              {BRAND_CONFIG.legalName}
            </h4>
            {BRAND_CONFIG.gstin && (
              <div className="text-[11px] font-mono text-slate-400">
                GSTIN: {BRAND_CONFIG.gstin}
              </div>
            )}
            {BRAND_CONFIG.businessAddress && (
              <div className="text-[11px] text-slate-500 max-w-xs">
                {BRAND_CONFIG.businessAddress}
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Order ID</div>
          <div className="text-xs font-mono font-medium text-slate-300">
            {receipt.orderId}
          </div>
        </div>
      </div>

      {/* Main Charge Display */}
      <div className="px-6 py-8 text-center bg-slate-950/40 border-b border-slate-800/60">
        <div className="inline-flex items-center justify-center p-2 rounded-full mb-3 bg-slate-800/60">
          {receipt.status === "COMPLETED" ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          ) : receipt.status === "REFUNDED" ? (
            <CheckCircle2 className="w-6 h-6 text-indigo-400" />
          ) : receipt.status === "PENDING" ? (
            <Clock className="w-6 h-6 text-amber-400" />
          ) : (
            <AlertCircle className="w-6 h-6 text-rose-400" />
          )}
        </div>
        <div className="text-3xl font-extrabold text-white tracking-tight">
          {formatPaise(receipt.grossAmountPaise)}
        </div>
        <div className="mt-2 flex items-center justify-center space-x-2">
          {getStatusBadge()}
        </div>
        <div className="text-xs text-slate-400 mt-2">
          {formatDateTime(receipt.createdAt)}
        </div>
      </div>

      {/* Breakdown Details */}
      <div className="p-6 space-y-4 text-sm">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
          <span className="text-slate-400">Purchased Item</span>
          <span className="font-medium text-slate-200 text-right max-w-xs truncate">
            {receipt.itemTitle}
          </span>
        </div>

        <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
          <span className="text-slate-400">Payment Method</span>
          <span className="font-mono text-slate-200">
            {receipt.paymentMethod} ({receipt.maskedReference})
          </span>
        </div>

        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>Net Amount (Base Price)</span>
          <span className="font-mono text-slate-300">
            {formatPaise(receipt.netAmountPaise)}
          </span>
        </div>

        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>Taxes (18% GST Included)</span>
          <span className="font-mono text-slate-300">
            {formatPaise(receipt.taxAmountPaise)}
          </span>
        </div>

        {isRefunded && (
          <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-xl space-y-2 mt-2">
            <div className="flex justify-between items-center text-xs font-semibold text-indigo-300">
              <span>Settled Refund Amount</span>
              <span className="font-mono">
                -{formatPaise(receipt.refundedAmountPaise || receipt.grossAmountPaise)}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Reversed to original payment source ({receipt.maskedReference}). Settlement times depend on bank/UPI networks (typically 2-5 business days).
            </div>
          </div>
        )}
      </div>

      {/* Trust & Verification Footer */}
      <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Verified FI Transaction Record</span>
        </div>
        <div className="flex space-x-2">
          {onHelp && (
            <button
              onClick={onHelp}
              className="inline-flex items-center text-slate-400 hover:text-white transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 mr-1" />
              Help
            </button>
          )}
          {onDownload && (
            <button
              onClick={onDownload}
              className="inline-flex items-center text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Download
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
