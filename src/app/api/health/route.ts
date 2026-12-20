import { NextResponse } from "next/server";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import { isSmtpConfigured } from "@/lib/email/mailer";
import { isGoogleOAuthConfigured } from "@/lib/auth/google";

export const dynamic = "force-dynamic";

export async function GET() {
  const postgresConfigured = isPostgresUrlConfigured();
  const googleOAuthConfigured = isGoogleOAuthConfigured();

  if (!postgresConfigured) {
    return NextResponse.json(
      {
        status: "error",
        service: "fi-platform",
        database: "unconfigured",
        smtpConfigured: isSmtpConfigured(),
        googleOAuthConfigured,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "fi-platform",
      database: "connected",
      smtpConfigured: isSmtpConfigured(),
      googleOAuthConfigured,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Health Check] Database error:", error);
    return NextResponse.json(
      {
        status: "error",
        service: "fi-platform",
        database: "disconnected",
        smtpConfigured: isSmtpConfigured(),
        googleOAuthConfigured,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

