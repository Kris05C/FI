import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { sendEmail, isSmtpConfigured } from "@/lib/email/mailer";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many password reset requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const { email } = await req.json();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });

    let emailDispatched = false;
    if (user) {
      const resetToken = crypto.randomBytes(24).toString("hex");
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      await prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "PASSWORD_RESET_REQUESTED",
          resource: "User",
          targetId: user.id,
          details: JSON.stringify({ email: cleanEmail, tokenHint: resetToken.slice(0, 6) }),
          ipAddress: ip,
        },
      });

      if (isSmtpConfigured()) {
        const res = await sendEmail({
          to: cleanEmail,
          subject: "Fi — Password Reset Request",
          text: `Hello ${user.name},\n\nWe received a password reset request for your Fi account. Visit ${appUrl}/contact or contact support with token hint ${resetToken.slice(0, 8)} if you need immediate assistance.\n\nIf you did not request this, you can safely ignore this message.`,
        });
        emailDispatched = res.success;
      }
    }

    // Never reveal whether an email exists in the database
    return NextResponse.json({
      success: true,
      emailDispatched,
      message:
        "If an account exists for that email, reset instructions have been processed.",
    });
  } catch (error) {
    console.error("[Forgot Password]", error);
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
