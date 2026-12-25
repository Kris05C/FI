"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Lock,
  Sparkles,
  Star,
  Zap,
  FlaskConical,
} from "lucide-react";

interface PaymentItem {
  type: "COURSE" | "PLAN_SUBSCRIPTION";
  id: string;
  title: string;
  description: string;
  pricePaise: number;
  interval?: string;
  thumbnail?: string;
}

interface PaymentViewProps {
  item: PaymentItem;
  userEmail: string;
  userName: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

function AnimatedHeadline({ text }: { text: string }) {
  return (
    <span className="font-display inline-flex flex-wrap gap-[0.06em]">
      {text.split(" ").map((word, wi) => (
        <span
          key={wi}
          className="char-reveal inline-block mr-1.5"
          style={{ animationDelay: `${wi * 60}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

function OrbitingParticles() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      <div
        className="absolute top-1/2 left-1/2 w-64 h-64 -translate-x-1/2 -translate-y-1/2 opacity-10"
        style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%)",
        }}
      />
      <div className="absolute top-1/2 left-1/2 w-0 h-0">
        <div className="orbit-particle-1 absolute w-2 h-2 rounded-full bg-indigo-400/60 shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
      </div>
      <div className="absolute top-1/2 left-1/2 w-0 h-0">
        <div className="orbit-particle-2 absolute w-1.5 h-1.5 rounded-full bg-violet-400/50 shadow-[0_0_4px_rgba(167,139,250,0.7)]" />
      </div>
      <div className="absolute top-1/2 left-1/2 w-0 h-0">
        <div className="orbit-particle-3 absolute w-1 h-1 rounded-full bg-emerald-400/60 shadow-[0_0_4px_rgba(52,211,153,0.7)]" />
      </div>
    </div>
  );
}

function ConfettiBurst() {
  const colors = ["#6366f1", "#a78bfa", "#34d399", "#f59e0b", "#ec4899"];
  const positions = [
    { top: "40%", left: "45%" },
    { top: "40%", left: "55%" },
    { top: "42%", left: "48%" },
    { top: "38%", left: "52%" },
    { top: "44%", left: "50%" },
  ];
  return (
    <>
      {positions.map((pos, i) => (
        <div
          key={i}
          className={`absolute w-2 h-2 rounded-sm confetti-${i + 1} pointer-events-none`}
          style={{ ...pos, background: colors[i], zIndex: 10 }}
        />
      ))}
    </>
  );
}

function PaymentMethodCard({
  selected,
  onClick,
  icon: Icon,
  label,
  subLabel,
}: {
  method: "UPI" | "CARD";
  selected: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
  subLabel: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const card = ref.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateY = (x / rect.width) * 18;
    const rotateX = -(y / rect.height) * 18;
    card.style.transform = `perspective(600px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(1.03) translateY(-3px)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const card = ref.current;
    if (!card) return;
    card.style.transform = selected
      ? "perspective(600px) rotateY(0deg) rotateX(0deg) scale(1.02) translateY(-2px)"
      : "perspective(600px) rotateY(0deg) rotateX(0deg) scale(1) translateY(0)";
  }, [selected]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transition:
          "transform 0.3s cubic-bezier(0.23,1,0.32,1), box-shadow 0.3s ease, border-color 0.3s ease",
        transformStyle: "preserve-3d",
        willChange: "transform",
        transform: selected ? "perspective(600px) scale(1.02) translateY(-2px)" : undefined,
      }}
      className={`relative p-4 rounded-xl border text-left flex flex-col gap-1.5 overflow-hidden ${
        selected
          ? "border-indigo-500 bg-gradient-to-br from-indigo-600/20 to-indigo-500/5 shadow-[0_8px_30px_rgba(99,102,241,0.3)]"
          : "border-slate-800 bg-slate-900/50 hover:border-slate-700 shadow-sm"
      }`}
    >
      <Icon
        className={`w-5 h-5 transition-colors ${
          selected ? "text-indigo-400" : "text-slate-500"
        }`}
      />
      <span
        className={`text-sm font-semibold font-display transition-colors ${
          selected ? "text-white" : "text-slate-400"
        }`}
      >
        {label}
      </span>
      <span className="text-[11px] text-slate-500">{subLabel}</span>
      {selected && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(99,102,241,0.9)] animate-pulse-glow" />
      )}
    </button>
  );
}

export function PaymentView({ item, userEmail, userName }: PaymentViewProps) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD">("UPI");
  const [referenceHint, setReferenceHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isDemoOrder, setIsDemoOrder] = useState(false);
  const [subscriptionPending, setSubscriptionPending] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [sandboxChallenge, setSandboxChallenge] = useState<{
    providerOrderId: string;
    demoPaymentId: string;
    demoSignature: string;
  } | null>(null);
  const [mounted, setMounted] = useState(false);

  const taxPaise = Math.round((item.pricePaise * 18) / 118);
  const basePaise = item.pricePaise - taxPaise;

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const loadRazorpay = (): Promise<boolean> => {
    if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const verifyWithServer = async (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    const verifyRes = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        paymentMethod,
        referenceHint: referenceHint.trim() || undefined,
      }),
    });
    const verified = await verifyRes.json();
    if (!verifyRes.ok) {
      throw new Error(verified.error || "Payment verification failed");
    }
    setOrderId(verified.order?.publicOrderId || null);
    setIsDemoOrder(Boolean(verified.order?.isDemo));
    setSandboxChallenge(null);
    setSuccess(true);
    router.refresh();
  };

  const verifySubscriptionWithServer = async (payload: {
    razorpay_subscription_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    const verifyRes = await fetch("/api/subscriptions/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const verified = await verifyRes.json();
    if (!verifyRes.ok) {
      throw new Error(verified.error || "Subscription verification failed");
    }
    setSubscriptionPending(!verified.accessActive);
    setSandboxChallenge(null);
    setSuccess(true);
    router.refresh();
  };

  const handlePay = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: item.type,
          courseId: item.type === "COURSE" ? item.id : undefined,
          planId: item.type === "PLAN_SUBSCRIPTION" ? item.id : undefined,
          interval: item.interval,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create order");

      if (data.freeEnrolment) {
        setOrderId(data.order?.publicOrderId || null);
        setIsDemoOrder(false);
        setSuccess(true);
        setLoading(false);
        router.refresh();
        return;
      }

      const checkout = data.checkout || data.subscriptionCheckout;

      // Sandbox Demo Checkout Boundary
      if (data.sandbox && checkout.sandboxCredentials) {
        setSandboxChallenge({
          providerOrderId: checkout.providerOrderId,
          demoPaymentId: checkout.sandboxCredentials.demoPaymentId,
          demoSignature: checkout.sandboxCredentials.demoSignature,
        });
        setLoading(false);
        return;
      }

      // Live / Test Razorpay Checkout
      const loaded = await loadRazorpay();
      if (!loaded) {
        throw new Error("Razorpay SDK failed to load. Check your internet connection.");
      }

      const options: Record<string, unknown> = {
        key: checkout.keyId,
        name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
        description: checkout.description,
        prefill: {
          name: userName,
          email: userEmail,
        },
        notes: {
          source: "fi-payment-page",
        },
        theme: { color: "#6366f1" },
        handler: async (response: Record<string, string>) => {
          try {
            if (response.razorpay_subscription_id) {
              await verifySubscriptionWithServer({
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            } else {
              await verifyWithServer({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            }
          } catch (verifyErr: any) {
            setError(verifyErr.message);
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      if (checkout.subscriptionId) {
        options.subscription_id = checkout.subscriptionId;
      } else {
        options.amount = checkout.amountPaise;
        options.currency = checkout.currency;
        options.order_id = checkout.providerOrderId;
      }

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleConfirmSandbox = async () => {
    if (!sandboxChallenge) return;
    setLoading(true);
    setError(null);
    try {
      await verifyWithServer({
        razorpay_order_id: sandboxChallenge.providerOrderId,
        razorpay_payment_id: sandboxChallenge.demoPaymentId,
        razorpay_signature: sandboxChallenge.demoSignature,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div
        className="relative bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 overflow-hidden"
        style={{ animation: "scaleIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both" }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, rgba(16,185,129,0.5) 0%, transparent 70%)" }}
          />
        </div>

        <div className="relative">
          <ConfettiBurst />
        </div>

        <div className="relative flex items-center justify-center">
          <div className="animate-success-flip w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-400/5 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)]">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
          </div>
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              className="absolute w-4 h-4 text-amber-400 animate-spin-slow"
              style={{
                top: `${25 + Math.sin((i * 2 * Math.PI) / 3) * 40}%`,
                left: `${50 + Math.cos((i * 2 * Math.PI) / 3) * 40}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + i}s`,
                opacity: 0.7,
              }}
            />
          ))}
        </div>

        <div className="animate-fade-in-up delay-200 relative z-10 space-y-2">
          {isDemoOrder && (
            <div className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-[11px] font-semibold text-amber-300">
              DEMO — NOT A REAL TRANSACTION
            </div>
          )}
          <h2 className="text-3xl font-bold font-display text-animate-gradient">
            {subscriptionPending ? "Authorization Submitted" : "Payment Verified!"}
          </h2>
          <p className="text-slate-400 text-sm">
            {subscriptionPending
              ? "Razorpay is confirming the first subscription charge. Your plan access will activate when that payment is confirmed."
              : item.type === "COURSE"
              ? "Your course access has been unlocked. Happy learning!"
              : "Your AI subscription is now active."}
          </p>
          {orderId && (
            <p className="text-xs text-slate-400 font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 inline-block">
              Order ID: {orderId}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 relative z-10 animate-fade-in-up delay-400">
          <Button
            className="w-full btn-shimmer"
            onClick={() =>
              router.push(
                item.type === "COURSE"
                  ? `/dashboard/learning/${item.id}`
                  : "/dashboard/ai-plan"
              )
            }
          >
            <Zap className="w-4 h-4 mr-2" />
            {item.type === "COURSE" ? "Start Learning" : "Go to My AI Plan"}
          </Button>
          {!subscriptionPending && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push("/dashboard/orders")}
            >
              View Order Receipt
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 transition-opacity duration-500 ${mounted ? "opacity-100" : "opacity-0"}`}>
      <Link
        href={item.type === "COURSE" ? "/courses" : "/pricing"}
        className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors group animate-slide-left"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5 group-hover:-translate-x-1 transition-transform" />
        Back to {item.type === "COURSE" ? "Courses" : "Pricing"}
      </Link>

      <div className="card-3d-wrapper animate-fade-in-up" style={{ animationDelay: "100ms" }}>
        <div className="relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden card-3d">
          <OrbitingParticles />

          <div className="relative bg-gradient-to-r from-indigo-900/40 via-slate-900/80 to-slate-900 px-6 py-5 border-b border-slate-800">
            <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />

            <div className="relative flex items-center gap-2 mb-2">
              <div className="lock-wiggle flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/15 border border-indigo-500/30">
                <Lock className="w-3 h-3 text-indigo-400" />
              </div>
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider font-display">
                Secure Checkout
              </span>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-bounce-soft" />
            </div>

            <h1 className="text-xl font-bold relative">
              <AnimatedHeadline text={item.title} />
            </h1>
            <p className="text-sm text-slate-400 mt-1 line-clamp-1 relative">
              {item.description}
            </p>
          </div>

          <div className="p-6 space-y-6 relative z-10">
            {error && (
              <div className="animate-slide-left p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-2 text-sm text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Order Summary */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-sm">
              <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold font-display mb-2">
                Order Summary
              </div>

              <div className="flex justify-between text-slate-300">
                <span>
                  {item.title}
                  {item.interval && (
                    <Badge variant="brand" className="ml-2 text-[10px]">
                      {item.interval}
                    </Badge>
                  )}
                </span>
                <span className="font-mono">{formatPaise(basePaise)}</span>
              </div>

              <div className="flex justify-between text-slate-500 text-xs">
                <span>GST (18% Included)</span>
                <span className="font-mono">{formatPaise(taxPaise)}</span>
              </div>

              {item.type === "PLAN_SUBSCRIPTION" && (
                <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/70">
                  Renews {item.interval === "YEARLY" ? "annually" : "monthly"} at{" "}
                  {formatPaise(item.pricePaise)}. Cancel anytime from My AI Plan; access stays active until period end.
                </div>
              )}

              <div className="border-t border-slate-800 pt-3 flex justify-between font-bold text-white">
                <span className="font-display">Total Payable</span>
                <span className="font-mono text-lg price-reveal text-animate-gradient">
                  {formatPaise(item.pricePaise)}
                </span>
              </div>
            </div>

            {sandboxChallenge ? (
              /* Interactive Sandbox Verification Boundary */
              <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-4 animate-scale-in">
                <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                  <FlaskConical className="w-4 h-4 shrink-0" />
                  <span>DEMO — NOT A REAL TRANSACTION</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sandbox mode is active (`PAYMENT_PROVIDER=DEMO_SANDBOX`). Authorizing below verifies a server-signed HMAC token without charging real money.
                </p>
                <div className="text-[11px] font-mono text-slate-400 bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                  Provider Order: {sandboxChallenge.providerOrderId}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={loading}
                    onClick={() => setSandboxChallenge(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 btn-shimmer bg-emerald-600 hover:bg-emerald-500"
                    loading={loading}
                    onClick={handleConfirmSandbox}
                  >
                    Confirm Sandbox Payment
                  </Button>
                </div>
              </div>
            ) : item.pricePaise === 0 ? (
              <>
                <div className="flex items-start gap-2 p-3 bg-emerald-950/30 border border-emerald-500/15 rounded-xl text-xs text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-300">Complimentary Access.</strong> No payment method is required for this free course enrolment.
                  </span>
                </div>

                <Button
                  className="w-full btn-shimmer btn-primary-glow relative overflow-hidden"
                  size="lg"
                  loading={loading}
                  onClick={handlePay}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Enrol for Free
                </Button>
              </>
            ) : (
              <>
                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-3 uppercase tracking-wider font-display">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <PaymentMethodCard
                      method="UPI"
                      selected={paymentMethod === "UPI"}
                      onClick={() => setPaymentMethod("UPI")}
                      icon={Smartphone}
                      label="UPI"
                      subLabel="GPay, PhonePe, Paytm"
                    />
                    <PaymentMethodCard
                      method="CARD"
                      selected={paymentMethod === "CARD"}
                      onClick={() => setPaymentMethod("CARD")}
                      icon={CreditCard}
                      label="Card"
                      subLabel="Visa, Mastercard, RuPay"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    {paymentMethod === "UPI"
                      ? "UPI Handle Hint (Optional, stored masked)"
                      : "Card Last 4 Digits Hint (Optional, never full card)"}
                  </label>
                  <input
                    type="text"
                    maxLength={paymentMethod === "CARD" ? 4 : 40}
                    value={referenceHint}
                    onChange={(e) => setReferenceHint(e.target.value)}
                    placeholder={paymentMethod === "UPI" ? "name@okaxis" : "4242"}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-start gap-2 p-3 bg-emerald-950/30 border border-emerald-500/15 rounded-xl text-xs text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-300">Server-Verified Checkout.</strong> Fi never stores card numbers, CVVs, or UPI PINs. All orders verify cryptographic signatures server-side.
                  </span>
                </div>

                <Button
                  className="w-full btn-shimmer btn-primary-glow relative overflow-hidden"
                  size="lg"
                  loading={loading}
                  onClick={handlePay}
                >
                  {!loading && <Lock className="w-4 h-4 mr-2 opacity-70" />}
                  Proceed to Pay {formatPaise(item.pricePaise)}
                </Button>
              </>
            )}

            <p className="text-center text-xs text-slate-500">
              By proceeding you agree to our{" "}
              <Link href="/legal/terms" className="text-indigo-400 hover:underline">
                Terms
              </Link>{" "}
              &amp;{" "}
              <Link href="/legal/refund-policy" className="text-indigo-400 hover:underline">
                Refund Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
