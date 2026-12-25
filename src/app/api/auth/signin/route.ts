import { NextRequest, NextResponse } from "next/server";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import bcrypt from "bcryptjs";
import {
  setSessionCookie,
  isSessionSecretConfigured,
  isBootstrapAdminEmail,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`signin:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    if (!isPostgresUrlConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set PostgreSQL DATABASE_URL and restart." },
        { status: 503 }
      );
    }

    if (!isSessionSecretConfigured()) {
      return NextResponse.json(
        { error: "Server session secret (AUTH_SECRET) is not configured." },
        { status: 503 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { email, password } = (body && typeof body === "object" ? body : {}) as {
      email?: unknown;
      password?: unknown;
    };

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password credentials" },
        { status: 401 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          error: user.googleId
            ? "This account uses Google Sign-In. Continue with Google or reset your password."
            : "Invalid email or password credentials",
        },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password credentials" },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN" && isBootstrapAdminEmail(user.email)) {
      const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
      if (adminCount === 0) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { role: "ADMIN" },
        });
        await prisma.auditLog.create({
          data: {
            actorId: user.id,
            action: "USER_ROLE_CHANGE",
            resource: "User",
            targetId: user.id,
            details: JSON.stringify({ event: "ADMIN_BOOTSTRAP", role: "ADMIN" }),
            ipAddress: ip,
          },
        });
      }
    }

    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as any,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Sign-in error:", error);
    const isDbError =
      error?.name === "PrismaClientInitializationError" ||
      String(error?.message || "").includes("Can't reach database");
    return NextResponse.json(
      {
        error: isDbError
          ? "Database connection unavailable. Please verify DATABASE_URL."
          : "An unexpected authentication error occurred",
      },
      { status: isDbError ? 503 : 500 }
    );
  }
}
