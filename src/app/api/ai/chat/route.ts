import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { processAICall } from "@/lib/ai/gateway";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { prompt, service = "CODE_REVIEW" } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const result = await processAICall({
      userId: user.id,
      service,
      prompt,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 429 });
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
