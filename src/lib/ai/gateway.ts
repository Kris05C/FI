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
    },
    include: {
      plan: true,
      usageRecords: true,
    },
  });

  const quotaLimit = sub ? sub.plan.monthlyQuotaUnits : 100;
  const currentUnitsUsed = sub
    ? sub.usageRecords.reduce((acc, r) => acc + r.unitsConsumed, 0)
    : await prisma.usageRecord
        .aggregate({
          where: { userId, subscriptionId: null },
          _sum: { unitsConsumed: true },
        })
        .then((res) => res._sum.unitsConsumed || 0);

  if (currentUnitsUsed >= quotaLimit) {
    return {
      success: false,
      error: `Monthly AI quota exceeded (${currentUnitsUsed}/${quotaLimit} units). Upgrade your plan for higher limits.`,
      quotaRemaining: 0,
    };
  }

  // 2. Perform protected server-side invocation
  const aiProvider = (process.env.AI_PROVIDER || "MOCK").toUpperCase();
  const apiKey = process.env.AI_API_KEY || "";
  let generatedResponse = "";

  if (aiProvider === "GEMINI" && apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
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
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are Fi Code Companion, a concise senior full-stack and security engineer.",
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
  } else if (aiProvider === "MOCK" || !apiKey) {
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
