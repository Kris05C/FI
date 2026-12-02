import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { isSmtpConfigured } from "@/lib/email/mailer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "fi-platform",
      database: "connected",
      smtpConfigured: isSmtpConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Health Check] Database error:", error);
    return NextResponse.json(
      {
        status: "error",
        service: "fi-platform",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

