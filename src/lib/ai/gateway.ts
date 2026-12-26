import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

const AI_PROVIDER_TIMEOUT_MS = 15_000;

export interface AICompletionRequest {
  userId: string;
  service: string; // e.g. "AI_CODE_REVIEW" | "AI_CHAT"
  prompt: string;
}

export interface AICompletionResponse {
  success: boolean;
  text?: string;
  quotaRemaining?: number;
  error?: string;
  statusCode?: number;
}

async function reserveQuotaUnit(userId: string, service: string): Promise<{
  ok: true;
  usageRecordId: string;
  quotaRemaining: number;
} | {
  ok: false;
  error: string;
  quotaRemaining: number;
  statusCode: number;
}> {
  const now = new Date();
  const quotaPeriodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const sub = await tx.subscription.findFirst({
            where: {
              userId,
              status: "ACTIVE",
              currentPeriodStart: { lte: now },
              currentPeriodEnd: { gt: now },
            },
            select: {
              id: true,
              plan: { select: { monthlyQuotaUnits: true } },
            },
          });

          const quotaLimit = sub ? sub.plan.monthlyQuotaUnits : 100;
          const usage = await tx.usageRecord.aggregate({
            where: sub
              ? { subscriptionId: sub.id, timestamp: { gte: quotaPeriodStart } }
              : { userId, subscriptionId: null, timestamp: { gte: quotaPeriodStart } },
            _sum: { unitsConsumed: true },
          });
          const currentUnitsUsed = usage._sum.unitsConsumed ?? 0;

          if (currentUnitsUsed >= quotaLimit) {
            return {
              ok: false as const,
              error: `Monthly AI quota exceeded (${currentUnitsUsed}/${quotaLimit} units). Upgrade your plan for higher limits.`,
              quotaRemaining: 0,
              statusCode: 429,
            };
          }

          const monthlyBudgetInr = Number(process.env.AI_MONTHLY_COST_BUDGET_INR || "0");
          const unitCostPaise = Math.max(
            1,
            Number(process.env.AI_ESTIMATED_UNIT_COST_PAISE || "50")
          );
          if (
            Number.isFinite(monthlyBudgetInr) &&
            monthlyBudgetInr > 0 &&
            Number.isFinite(unitCostPaise)
          ) {
            const globalUsage = await tx.usageRecord.aggregate({
              where: { timestamp: { gte: quotaPeriodStart } },
              _sum: { unitsConsumed: true },
            });
            const totalUnitsThisMonth = globalUsage._sum.unitsConsumed ?? 0;
            const estimatedSpendPaise = (totalUnitsThisMonth + 1) * unitCostPaise;
            if (estimatedSpendPaise > Math.round(monthlyBudgetInr * 100)) {
              return {
                ok: false as const,
                error:
                  "Platform monthly AI spend cap reached. Please contact support or try again next billing cycle.",
                quotaRemaining: 0,
                statusCode: 503,
              };
            }
          }

          const record = await tx.usageRecord.create({
            data: {
              userId,
              subscriptionId: sub ? sub.id : null,
              serviceName: service,
              unitsConsumed: 1,
            },
          });

          return {
            ok: true as const,
            usageRecordId: record.id,
            quotaRemaining: quotaLimit - (currentUnitsUsed + 1),
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2034" &&
        attempt < 2
      ) {
        continue;
      }
      throw err;
    }
  }

  return {
    ok: false,
    error: "Too many concurrent AI requests. Please retry.",
    quotaRemaining: 0,
    statusCode: 429,
  };
}

/**
 * Server-Side AI Metering & Gateway
 * Enforces user quotas against active subscription tier with atomic unit reservation.
 * Supports GEMINI, OPENAI, and deterministic MOCK mode for local/staging runs.
 */
export async function processAICall(
  request: AICompletionRequest
): Promise<AICompletionResponse> {
  const { userId, service, prompt } = request;

  // 1. Validate provider configuration before reserving quota
  const isProduction = process.env.NODE_ENV === "production";
  const aiProvider = (process.env.AI_PROVIDER || (isProduction ? "" : "MOCK")).toUpperCase();
  const apiKey =
    process.env.AI_API_KEY?.trim() ||
    (aiProvider === "GEMINI"
      ? process.env.GEMINI_API_KEY?.trim()
      : aiProvider === "OPENAI"
      ? process.env.OPENAI_API_KEY?.trim()
      : "") ||
    "";

  if (isProduction && (!["GEMINI", "OPENAI"].includes(aiProvider) || !apiKey)) {
    return {
      success: false,
      error: "A live AI provider and API key must be configured.",
      statusCode: 503,
    };
  }

  if (!["GEMINI", "OPENAI", "MOCK"].includes(aiProvider) && !( !isProduction && !apiKey )) {
    return {
      success: false,
      error: `Unsupported AI provider configuration: ${aiProvider}`,
      statusCode: 503,
    };
  }

  // 2. Atomically check and reserve 1 quota unit
  const reservation = await reserveQuotaUnit(userId, service);
  if (!reservation.ok) {
    return {
      success: false,
      error: reservation.error,
      quotaRemaining: reservation.quotaRemaining,
      statusCode: reservation.statusCode,
    };
  }

  const releaseReservedUnit = async () => {
    await prisma.usageRecord.delete({ where: { id: reservation.usageRecordId } }).catch(() => {});
  };

  // 3. Perform protected server-side invocation
  let generatedResponse = "";

  if (aiProvider === "GEMINI" && apiKey) {
    const geminiModel = process.env.AI_MODEL?.trim() || "gemini-2.5-flash";
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(AI_PROVIDER_TIMEOUT_MS),
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: "You are Fi's AI assistant. Give concise, careful answers about software engineering and technology learning. State uncertainty and do not claim to have executed or verified code.",
                },
              ],
            },
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        generatedResponse =
          data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
      } else {
        await releaseReservedUnit();
        return {
          success: false,
          error: "The AI provider returned an unsuccessful response.",
          quotaRemaining: reservation.quotaRemaining + 1,
          statusCode: 502,
        };
      }
    } catch {
      await releaseReservedUnit();
      return {
        success: false,
        error: "The AI provider is temporarily unavailable.",
        quotaRemaining: reservation.quotaRemaining + 1,
        statusCode: 503,
      };
    }
  } else if (aiProvider === "OPENAI" && apiKey) {
    const openAiModel = process.env.AI_MODEL?.trim() || "gpt-4o-mini";
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(AI_PROVIDER_TIMEOUT_MS),
        body: JSON.stringify({
          model: openAiModel,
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
        await releaseReservedUnit();
        return {
          success: false,
          error: "The OpenAI provider returned an unsuccessful response.",
          quotaRemaining: reservation.quotaRemaining + 1,
          statusCode: 502,
        };
      }
    } catch {
      await releaseReservedUnit();
      return {
        success: false,
        error: "The OpenAI provider is temporarily unavailable.",
        quotaRemaining: reservation.quotaRemaining + 1,
        statusCode: 503,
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
    await releaseReservedUnit();
    return {
      success: false,
      error: `Unsupported AI provider configuration: ${aiProvider}`,
      quotaRemaining: reservation.quotaRemaining + 1,
      statusCode: 503,
    };
  }

  return {
    success: true,
    text: generatedResponse,
    quotaRemaining: reservation.quotaRemaining,
  };
}
