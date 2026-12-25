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
    const rl = checkRateLimit(`signup:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many sign-up attempts. Please wait a minute." },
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

    const { name, email, password } = (body && typeof body === "object" ? body : {}) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return NextResponse.json(
        { error: "Name must be between 2 and 80 characters" },
        { status: 400 }
      );
    }

    if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { error: "Password must be between 8 and 72 bytes long" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email address already exists" },
        { status: 409 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let initialRole: "LEARNER" | "ADMIN" = "LEARNER";
    if (isBootstrapAdminEmail(cleanEmail)) {
      const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
      if (adminCount === 0) {
        initialRole = "ADMIN";
      }
    }

    const newUser = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: initialRole,
        emailVerifiedAt: new Date(),
      },
    });

    if (initialRole === "ADMIN") {
      await prisma.auditLog.create({
        data: {
          actorId: newUser.id,
          action: "USER_ROLE_CHANGE",
          resource: "User",
          targetId: newUser.id,
          details: JSON.stringify({ event: "ADMIN_BOOTSTRAP", role: "ADMIN" }),
          ipAddress: ip,
        },
      });
    }

    await setSessionCookie({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: initialRole,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error: any) {
    console.error("Sign-up error:", error);
    const isDbError =
      error?.name === "PrismaClientInitializationError" ||
      String(error?.message || "").includes("Can't reach database");
    return NextResponse.json(
      {
        error: isDbError
          ? "Database connection unavailable. Please verify DATABASE_URL."
          : "Failed to create user account",
      },
      { status: isDbError ? 503 : 500 }
    );
  }
}
