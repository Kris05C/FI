import { NextRequest, NextResponse } from "next/server";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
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

    if (!isPostgresUrlConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set PostgreSQL DATABASE_URL." },
        { status: 503 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const email = body && typeof body === "object" ? (body as Record<string, unknown>).email : undefined;
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/auth/reset-password?token=${rawToken}`;

      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        }),
        prisma.auditLog.create({
          data: {
            actorId: user.id,
            action: "PASSWORD_RESET_REQUESTED",
            resource: "User",
            targetId: user.id,
            details: JSON.stringify({ expiresAt: expiresAt.toISOString() }),
            ipAddress: ip,
          },
        }),
      ]);

      if (isSmtpConfigured()) {
        await sendEmail({
          to: cleanEmail,
          subject: "Fi — Password Reset Request",
          text: `Hello ${user.name},\n\nWe received a password reset request for your Fi account.\nReset your password within 30 minutes using this link:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this message.`,
        });
      } else if (process.env.NODE_ENV !== "production") {
        console.info(`[Forgot Password] Dev reset link for ${cleanEmail}: ${resetUrl}`);
      }
    }

    // Never reveal whether an email exists in the database
    return NextResponse.json({
      success: true,
      message:
        "If an account exists for that email, reset instructions have been sent.",
    });
  } catch (error) {
    console.error("[Forgot Password]", error);
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
