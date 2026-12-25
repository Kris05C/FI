import crypto from "crypto";

type Interval = "MONTHLY" | "YEARLY";

type RazorpaySubscription = {
  id: string;
  status: string;
  paid_count?: number;
  current_start?: number | null;
  current_end?: number | null;
  plan_id: string;
};

type RazorpayPlan = {
  period: string;
  interval: number;
  item?: {
    amount: number;
    currency: string;
  };
};

export const SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS = 60 * 60;

function getCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

  if (
    !keyId ||
    !keySecret ||
    keyId.includes("placeholder") ||
    keySecret.includes("placeholder")
  ) {
    throw new Error("Razorpay subscription credentials are not configured.");
  }

  return { keyId, keySecret };
}

function getAuthorizationHeader(): string {
  const { keyId, keySecret } = getCredentials();
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export async function createRazorpaySubscription({
  planId,
  interval,
  localSubscriptionId,
}: {
  planId: string;
  interval: Interval;
  localSubscriptionId: string;
}): Promise<{ subscription: RazorpaySubscription; keyId: string }> {
  const { keyId } = getCredentials();
  const response = await fetch("https://api.razorpay.com/v1/subscriptions", {
    method: "POST",
    headers: {
      Authorization: getAuthorizationHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      plan_id: planId,
      total_count: interval === "YEARLY" ? 100 : 1200,
      quantity: 1,
      customer_notify: true,
      expire_by: Math.floor(Date.now() / 1000) + SUBSCRIPTION_AUTHORIZATION_TTL_SECONDS,
      notes: { fi_subscription_id: localSubscriptionId },
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    console.error("[Razorpay Subscription] Create failed:", response.status);
    throw new Error("Could not start recurring billing with Razorpay.");
  }

  const subscription = (await response.json()) as RazorpaySubscription;
  if (!subscription.id) {
    throw new Error("Razorpay returned an invalid subscription response.");
  }

  return { subscription, keyId };
}

export async function validateRazorpayPlan({
  planId,
  interval,
  amountPaise,
}: {
  planId: string;
  interval: Interval;
  amountPaise: number;
}): Promise<void> {
  const response = await fetch(
    `https://api.razorpay.com/v1/plans/${encodeURIComponent(planId)}`,
    {
      headers: { Authorization: getAuthorizationHeader() },
      signal: AbortSignal.timeout(15_000),
    }
  );

  if (!response.ok) {
    console.error("[Razorpay Plan] Lookup failed:", response.status);
    throw new Error("Could not verify the configured Razorpay billing plan.");
  }

  const plan = (await response.json()) as RazorpayPlan;
  const expectedPeriod = interval === "YEARLY" ? "yearly" : "monthly";
  if (
    plan.period !== expectedPeriod ||
    plan.interval !== 1 ||
    plan.item?.amount !== amountPaise ||
    plan.item?.currency !== "INR"
  ) {
    throw new Error(
      "The configured Razorpay plan does not match the displayed price and billing interval."
    );
  }
}

export function verifyRazorpaySubscriptionSignature({
  paymentId,
  subscriptionId,
  signature,
}: {
  paymentId: string;
  subscriptionId: string;
  signature: string;
}): boolean {
  const { keySecret } = getCredentials();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${paymentId}|${subscriptionId}`)
    .digest("hex");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  return (
    actualBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(actualBuffer, expectedBuffer)
  );
}

export async function fetchRazorpaySubscription(
  subscriptionId: string
): Promise<RazorpaySubscription | null> {
  const response = await fetch(
    `https://api.razorpay.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`,
    {
      headers: { Authorization: getAuthorizationHeader() },
      signal: AbortSignal.timeout(15_000),
    }
  );
  if (!response.ok) return null;
  return (await response.json()) as RazorpaySubscription;
}

export async function cancelRazorpaySubscription(
  subscriptionId: string
): Promise<void> {
  const response = await fetch(
    `https://api.razorpay.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    {
      method: "POST",
      headers: {
        Authorization: getAuthorizationHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ cancel_at_cycle_end: true }),
      signal: AbortSignal.timeout(15_000),
    }
  );

  if (!response.ok) {
    console.error("[Razorpay Subscription] Cancel failed:", response.status);
    throw new Error("Could not cancel the Razorpay subscription.");
  }
}
