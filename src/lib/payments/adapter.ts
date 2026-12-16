import crypto from "crypto";

export interface CreateOrderParams {
  orderId: string;
  amountPaise: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface OrderResult {
  providerOrderId: string;
  amountPaise: number;
  currency: string;
  keyId?: string;
  sandbox: boolean;
}

export interface VerifyPaymentParams {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface InitiateRefundParams {
  providerPaymentId: string;
  amountPaise: number;
  reason: string;
  idempotencyKey: string;
}

export interface RefundResult {
  providerRefundId: string;
  amountPaise: number;
  status: "INITIATED" | "COMPLETED" | "FAILED";
  message?: string;
}

export interface IPaymentAdapter {
  name: string;
  isSandbox: boolean;
  createOrder(params: CreateOrderParams): Promise<OrderResult>;
  verifyPaymentSignature(params: VerifyPaymentParams): Promise<boolean>;
  initiateRefund(params: InitiateRefundParams): Promise<RefundResult>;
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Sandboxed Demo Payment Adapter
 * Used only when PAYMENT_PROVIDER=DEMO_SANDBOX.
 * Uses server-side HMAC-SHA256 signatures and flags all orders as DEMO.
 */
export class DemoSandboxPaymentAdapter implements IPaymentAdapter {
  name = "DEMO_SANDBOX";
  isSandbox = true;
  private secret: string;

  constructor(secret?: string) {
    this.secret = secret || process.env.AUTH_SECRET || "fi_sandbox_hmac_secret";
  }

  signDemoPayment(providerOrderId: string, providerPaymentId: string): string {
    return crypto
      .createHmac("sha256", this.secret)
      .update(`${providerOrderId}|${providerPaymentId}`)
      .digest("hex");
  }

  async createOrder(params: CreateOrderParams): Promise<OrderResult> {
    return {
      providerOrderId: `demo_order_${params.orderId}_${Date.now()}`,
      amountPaise: params.amountPaise,
      currency: params.currency || "INR",
      keyId: "demo_sandbox_key",
      sandbox: true,
    };
  }

  async verifyPaymentSignature(params: VerifyPaymentParams): Promise<boolean> {
    if (!params.providerOrderId || !params.providerPaymentId || !params.signature) {
      return false;
    }
    const expected = this.signDemoPayment(
      params.providerOrderId,
      params.providerPaymentId
    );
    return timingSafeHexEqual(expected, params.signature);
  }

  async initiateRefund(params: InitiateRefundParams): Promise<RefundResult> {
    return {
      providerRefundId: `demo_rfnd_${Date.now()}_${params.idempotencyKey.slice(0, 8)}`,
      amountPaise: params.amountPaise,
      status: "COMPLETED",
      message: "DEMO — Sandbox refund simulated and settled.",
    };
  }
}

/**
 * Razorpay Standard Adapter
 */
export class RazorpayPaymentAdapter implements IPaymentAdapter {
  name = "RAZORPAY";
  isSandbox = false;
  private keyId: string;
  private keySecret: string;

  constructor(keyId: string, keySecret: string) {
    this.keyId = keyId;
    this.keySecret = keySecret;
    this.isSandbox = keyId.startsWith("rzp_test_");
  }

  private assertConfigured() {
    if (
      !this.keyId ||
      !this.keySecret ||
      this.keyId.includes("placeholder") ||
      this.keySecret.includes("placeholder")
    ) {
      throw new Error(
        "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or switch PAYMENT_PROVIDER=DEMO_SANDBOX for local testing."
      );
    }
  }

  async createOrder(params: CreateOrderParams): Promise<OrderResult> {
    this.assertConfigured();

    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: params.amountPaise,
        currency: params.currency,
        receipt: params.receipt,
        notes: params.notes,
      }),
    });

    if (!response.ok) {
      throw new Error(`Razorpay order creation failed: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      providerOrderId: data.id,
      amountPaise: data.amount,
      currency: data.currency,
      keyId: this.keyId,
      sandbox: this.isSandbox,
    };
  }

  async verifyPaymentSignature(params: VerifyPaymentParams): Promise<boolean> {
    this.assertConfigured();
    const expectedSignature = crypto
      .createHmac("sha256", this.keySecret)
      .update(`${params.providerOrderId}|${params.providerPaymentId}`)
      .digest("hex");
    return timingSafeHexEqual(expectedSignature, params.signature);
  }

  async initiateRefund(params: InitiateRefundParams): Promise<RefundResult> {
    this.assertConfigured();

    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${params.providerPaymentId}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": params.idempotencyKey,
        },
        body: JSON.stringify({
          amount: params.amountPaise,
          notes: { reason: params.reason },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        providerRefundId: "",
        amountPaise: params.amountPaise,
        status: "FAILED",
        message: err.error?.description || "Provider refund failed",
      };
    }

    const data = await response.json();
    return {
      providerRefundId: data.id,
      amountPaise: data.amount,
      status: data.status === "processed" ? "COMPLETED" : "INITIATED",
    };
  }
}

export function getPaymentAdapter(providerOverride?: string): IPaymentAdapter {
  const configuredProvider = providerOverride || process.env.PAYMENT_PROVIDER;
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction && !configuredProvider) {
    throw new Error("PAYMENT_PROVIDER must be explicitly configured in production.");
  }

  const provider = (configuredProvider || "DEMO_SANDBOX").toUpperCase();
  if (provider === "RAZORPAY") {
    const keyId = process.env.RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    if (
      isProduction &&
      (!keyId.startsWith("rzp_live_") ||
        !keySecret ||
        keySecret.includes("placeholder") ||
        !webhookSecret ||
        webhookSecret.includes("placeholder"))
    ) {
      throw new Error(
        "Production requires live Razorpay keys and a configured webhook secret."
      );
    }

    const adapter = new RazorpayPaymentAdapter(
      keyId,
      keySecret
    );
    if (isProduction && adapter.isSandbox) {
      throw new Error("Razorpay test credentials cannot be used in production.");
    }
    return adapter;
  }
  if (provider === "DEMO_SANDBOX") {
    if (isProduction) {
      throw new Error("DEMO_SANDBOX cannot be used in production.");
    }
    return new DemoSandboxPaymentAdapter();
  }
  throw new Error(`Unsupported payment provider: ${provider}`);
}
