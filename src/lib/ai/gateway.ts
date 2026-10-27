import { prisma } from "@/lib/db/prisma";

export interface AICompletionRequest {
  userId: string;
  service: string; // e.g. "CODE_REVIEW" | "TUTOR_CHAT"
  prompt: string;
}

export interface AICompletionResponse {
  success: boolean;
  text?: string;
  quotaRemaining?: number;
  error?: string;
}

/**
 * Server-Side AI Metering & Gateway
 * Enforces user quotas against active subscription tier
 */
export async function processAICall(
  request: AICompletionRequest
): Promise<AICompletionResponse> {
  const { userId, service, prompt } = request;

  // 1. Fetch user active subscription
  const sub = await prisma.subscription.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },
    include: {
      plan: true,
      usageRecords: true,
    },
  });

  const quotaLimit = sub ? sub.plan.monthlyQuotaUnits : 50; // default free unauthenticated/unsubscribed limit
  const currentUnitsUsed = sub
    ? sub.usageRecords.reduce((acc, r) => acc + r.unitsConsumed, 0)
    : 0;

  if (currentUnitsUsed >= quotaLimit) {
    return {
      success: false,
      error: `Monthly AI quota exceeded (${currentUnitsUsed}/${quotaLimit} units). Upgrade your plan for higher limits.`,
      quotaRemaining: 0,
    };
  }

  // 2. Perform protected server-side invocation
  const aiProvider = process.env.AI_PROVIDER || "MOCK";
  let generatedResponse = "";

  if (aiProvider === "GEMINI" && process.env.AI_API_KEY) {
    // If live API key is configured
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.AI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        generatedResponse =
          data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
      } else {
        generatedResponse = `[Sandbox AI Assist]: Analysis completed for: "${prompt.slice(0, 60)}..." (Fallback mode)`;
      }
    } catch {
      generatedResponse = `[Sandbox AI Assist]: Analysis completed for: "${prompt.slice(0, 60)}..." (Offline mode)`;
    }
  } else {
    // Deterministic, secure local sandbox response
    generatedResponse = `[FI Code Companion]: Based on the architectural principles of clean TypeScript, here is the suggested optimization:\n\nEnsure strict typing on input parameters and enforce immutability with 'readonly' properties where suitable.`;
  }

  // 3. Increment usage metering
  await prisma.usageRecord.create({
    data: {
      userId,
      subscriptionId: sub ? sub.id : null,
      serviceName: service,
      unitsConsumed: 1,
    },
  });

  const remaining = quotaLimit - (currentUnitsUsed + 1);

  return {
    success: true,
    text: generatedResponse,
    quotaRemaining: remaining,
  };
}
