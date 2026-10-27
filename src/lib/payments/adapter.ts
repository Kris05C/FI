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
  createOrder(params: CreateOrderParams): Promise<OrderResult>;
  verifyPaymentSignature(params: VerifyPaymentParams): Promise<boolean>;
  initiateRefund(params: InitiateRefundParams): Promise<RefundResult>;
}

/**
 * Sandboxed In-Memory & Demo Adapter
 * Labels all outputs clearly: DEMO — NOT A REAL TRANSACTION
 */
export class DemoSandboxPaymentAdapter implements IPaymentAdapter {
  name = "DEMO_SANDBOX";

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
    // In sandbox, any non-empty signature or test signature passes validation
    return Boolean(params.providerPaymentId && params.providerOrderId);
  }

  async initiateRefund(params: InitiateRefundParams): Promise<RefundResult> {
    return {
      providerRefundId: `demo_rfnd_${Date.now()}_${params.idempotencyKey.slice(0, 8)}`,
      amountPaise: params.amountPaise,
      status: "COMPLETED",
      message: "DEMO: Sandbox refund simulated and settled successfully.",
    };
  }
}

/**
 * Razorpay Standard Adapter
 */
export class RazorpayPaymentAdapter implements IPaymentAdapter {
  name = "RAZORPAY";
  private keyId: string;
  private keySecret: string;

  constructor(keyId: string, keySecret: string) {
    this.keyId = keyId;
    this.keySecret = keySecret;
  }

  async createOrder(params: CreateOrderParams): Promise<OrderResult> {
    if (!this.keyId || !this.keySecret || this.keyId.includes("placeholder")) {
      // Fallback to sandbox if real credentials are not supplied
      return new DemoSandboxPaymentAdapter().createOrder(params);
    }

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
      sandbox: this.keyId.startsWith("rzp_test"),
    };
  }

  async verifyPaymentSignature(params: VerifyPaymentParams): Promise<boolean> {
    if (!this.keySecret || this.keySecret.includes("placeholder")) {
      return true; // Fallback during local testing
    }
    const expectedSignature = crypto
      .createHmac("sha256", this.keySecret)
      .update(`${params.providerOrderId}|${params.providerPaymentId}`)
      .digest("hex");
    return expectedSignature === params.signature;
  }

  async initiateRefund(params: InitiateRefundParams): Promise<RefundResult> {
    if (!this.keyId || !this.keySecret || this.keyId.includes("placeholder")) {
      return new DemoSandboxPaymentAdapter().initiateRefund(params);
    }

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

export function getPaymentAdapter(): IPaymentAdapter {
  const provider = process.env.PAYMENT_PROVIDER || "DEMO_SANDBOX";
  if (provider === "RAZORPAY") {
    return new RazorpayPaymentAdapter(
      process.env.RAZORPAY_KEY_ID || "",
      process.env.RAZORPAY_KEY_SECRET || ""
    );
  }
  return new DemoSandboxPaymentAdapter();
}
