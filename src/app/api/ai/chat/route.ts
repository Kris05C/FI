import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { processAICall } from "@/lib/ai/gateway";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";

const ALLOWED_SERVICES = new Set([
  "AI_CHAT",
  "AI_CODE_REVIEW",
  "CODE_REVIEW",
  "TUTOR_CHAT",
]);

export async function POST(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit(`ai:${user.id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded for AI Companion. Please pause for a moment." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { prompt, service } = (body && typeof body === "object" ? body : {}) as {
      prompt?: unknown;
      service?: unknown;
    };

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    if (prompt.length > 4000) {
      return NextResponse.json(
        { error: "Prompt exceeds maximum length of 4,000 characters" },
        { status: 400 }
      );
    }

    const safeService =
      typeof service === "string" && ALLOWED_SERVICES.has(service)
        ? service
        : "AI_CHAT";

    const result = await processAICall({
      userId: user.id,
      service: safeService,
      prompt: prompt.trim(),
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode || 429 }
      );
    }

    return NextResponse.json({
      success: true,
      text: result.text,
      quotaRemaining: result.quotaRemaining,
    });
  } catch (error: any) {
    console.error("AI gateway route error:", error);
    return NextResponse.json({ error: "AI interaction failed" }, { status: 500 });
  }
}
