"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, CheckCircle2, AlertCircle, CreditCard, Smartphone } from "lucide-react";

interface CheckoutButtonProps {
  courseId: string;
  courseTitle: string;
  pricePaise: number;
  isLoggedIn: boolean;
}

export function CourseCheckoutButton({
  courseId,
  courseTitle,
  pricePaise,
  isLoggedIn,
}: CheckoutButtonProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD">("UPI");
  const [maskedUpi, setMaskedUpi] = useState("user***@okhdfcbank");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<any>(null);

  const taxPaise = Math.round((pricePaise * 18) / 118);
  const netPaise = pricePaise - taxPaise;

  const handleStartCheckout = () => {
    if (!isLoggedIn) {
      router.push("/auth/signin");
      return;
    }
    setModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: "COURSE",
          courseId,
          paymentMethod,
          maskedReference: paymentMethod === "UPI" ? maskedUpi : "•••• 4242",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Payment checkout failed");
      }

      setSuccessOrder(data.order);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button size="lg" className="w-full" onClick={handleStartCheckout}>
        Enrol in Course Now
      </Button>

      {/* Checkout Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!loading) setModalOpen(false);
        }}
        title={successOrder ? "Payment Confirmed!" : "Secure Course Checkout"}
        description={
          successOrder
            ? "Your enrolment has been activated successfully."
            : "Review your purchase and choose payment method."
        }
      >
        {successOrder ? (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">Enrolment Active</h3>
              <p className="text-xs text-slate-400 mt-1">
                Order ID: <span className="font-mono text-slate-200">{successOrder.publicOrderId}</span>
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Amount Paid</span>
                <span className="font-bold text-white">{formatPaise(successOrder.grossAmountPaise)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <Badge variant="success">Completed</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Type</span>
                <span className="text-slate-300">DEMO — NOT A REAL TRANSACTION</span>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={() => {
                setModalOpen(false);
                router.push(`/dashboard/learning/${courseId}`);
              }}
            >
              Start Course Learning Now
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center text-sm text-rose-400">
                <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Order Summary */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-sm">
              <div className="font-semibold text-white">{courseTitle}</div>
              <div className="flex justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                <span>Base Price</span>
                <span>{formatPaise(netPaise)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>18% GST (Included)</span>
                <span>{formatPaise(taxPaise)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                <span>Total Amount Payable</span>
                <span>{formatPaise(pricePaise)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Choose Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("UPI")}
                  className={`p-3 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                    paymentMethod === "UPI"
                      ? "border-indigo-500 bg-indigo-500/10 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold">UPI (GPay/PhonePe)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("CARD")}
                  className={`p-3 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                    paymentMethod === "CARD"
                      ? "border-indigo-500 bg-indigo-500/10 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold">Credit/Debit Card</span>
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-xl text-xs text-slate-300 flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Sandbox Sandbox Mode:</strong> No real payment card will be charged. All transactions will be tagged as DEMO in accordance with financial integrity rules.
              </span>
            </div>

            <Button
              className="w-full"
              size="lg"
              loading={loading}
              onClick={handleConfirmPayment}
            >
              Pay {formatPaise(pricePaise)} & Enrol
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
