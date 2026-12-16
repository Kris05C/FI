import { prisma } from "@/lib/db/prisma";

const AI_PROVIDER_TIMEOUT_MS = 15_000;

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
 * Enforces user quotas against active subscription tier.
 * Supports GEMINI, OPENAI, and deterministic MOCK mode for local/staging runs.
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
      currentPeriodStart: { lte: new Date() },
      currentPeriodEnd: { gt: new Date() },
    },
    select: {
      id: true,
      plan: { select: { monthlyQuotaUnits: true } },
    },
  });

  const quotaLimit = sub ? sub.plan.monthlyQuotaUnits : 100;
  const quotaPeriodStart = new Date();
  quotaPeriodStart.setUTCDate(1);
  quotaPeriodStart.setUTCHours(0, 0, 0, 0);
  const usage = await prisma.usageRecord.aggregate({
    where: sub
      ? { subscriptionId: sub.id, timestamp: { gte: quotaPeriodStart } }
      : { userId, subscriptionId: null, timestamp: { gte: quotaPeriodStart } },
    _sum: { unitsConsumed: true },
  });
  const currentUnitsUsed = usage._sum.unitsConsumed ?? 0;

  if (currentUnitsUsed >= quotaLimit) {
    return {
      success: false,
      error: `Monthly AI quota exceeded (${currentUnitsUsed}/${quotaLimit} units). Upgrade your plan for higher limits.`,
      quotaRemaining: 0,
    };
  }

  // 2. Perform protected server-side invocation
  const isProduction = process.env.NODE_ENV === "production";
  const aiProvider = (process.env.AI_PROVIDER || (isProduction ? "" : "MOCK")).toUpperCase();
  const apiKey = process.env.AI_API_KEY || "";
  let generatedResponse = "";

  if (isProduction && (!["GEMINI", "OPENAI"].includes(aiProvider) || !apiKey)) {
    return {
      success: false,
      error: "A live AI provider and API key must be configured.",
      quotaRemaining: quotaLimit - currentUnitsUsed,
    };
  }

  if (aiProvider === "GEMINI" && apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(AI_PROVIDER_TIMEOUT_MS),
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
        return {
          success: false,
          error: "The AI provider returned an unsuccessful response.",
          quotaRemaining: quotaLimit - currentUnitsUsed,
        };
      }
    } catch {
      return {
        success: false,
        error: "The AI provider is temporarily unavailable.",
        quotaRemaining: quotaLimit - currentUnitsUsed,
      };
    }
  } else if (aiProvider === "OPENAI" && apiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(AI_PROVIDER_TIMEOUT_MS),
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are Fi's AI assistant. Give concise, careful answers about software engineering and technology learning. State uncertainty and do not claim to have executed or verified code.",
            },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        generatedResponse =
          data.choices?.[0]?.message?.content || "No response generated.";
      } else {
        return {
          success: false,
          error: "The OpenAI provider returned an unsuccessful response.",
          quotaRemaining: quotaLimit - currentUnitsUsed,
        };
      }
    } catch {
      return {
        success: false,
        error: "The OpenAI provider is temporarily unavailable.",
        quotaRemaining: quotaLimit - currentUnitsUsed,
      };
    }
  } else if (!isProduction && (aiProvider === "MOCK" || !apiKey)) {
    generatedResponse = [
      `[Fi AI Companion — Preview Mode (${service})]`,
      `Query analyzed: "${prompt.trim().slice(0, 140)}${prompt.trim().length > 140 ? "…" : ""}"`,
      "",
      "Recommended Engineering Checklist:",
      "1. Validate all request payloads at the API boundary before touching Prisma.",
      "2. Keep financial calculations in integer paise (Math.round((gross * 18) / 118)).",
      "3. Enforce server-side session & RBAC checks before mutating protected records.",
      "",
      "Tip: Set AI_PROVIDER=GEMINI or OPENAI with AI_API_KEY in .env for live model output.",
    ].join("\n");
  } else {
    return {
      success: false,
      error: `Unsupported AI provider configuration: ${aiProvider}`,
      quotaRemaining: quotaLimit - currentUnitsUsed,
    };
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
