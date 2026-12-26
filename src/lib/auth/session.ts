import { cookies } from "next/headers";
import { SessionUser } from "@/types";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";

const COOKIE_NAME = "fi_session";

function getSessionSecret(): string {
  const secret = process.env.AUTH_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
      throw new Error("AUTH_SECRET must be configured with at least 32 bytes in production.");
    }
    if (secret.startsWith("replace-with-")) {
      throw new Error("AUTH_SECRET is still using the example placeholder.");
    }
  }

  return secret || "fi_default_secret_fallback_key_2026";
}

export function isSessionSecretConfigured(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  const secret = process.env.AUTH_SECRET || "";
  return Buffer.byteLength(secret, "utf8") >= 32 && !secret.startsWith("replace-with-");
}

export function isBootstrapAdminEmail(email: string): boolean {
  const configured = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  if (!configured) return false;
  return email.trim().toLowerCase() === configured;
}

async function getCryptoKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const payload = JSON.stringify({
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  const enc = new TextEncoder();
  const data = enc.encode(payload);
  const key = await getCryptoKey();
  const signature = await crypto.subtle.sign("HMAC", key, data);
  const sigHex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const b64Payload = Buffer.from(payload).toString("base64url");
  return `${b64Payload}.${sigHex}`;
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [b64Payload, sigHex] = parts;
    const payloadStr = Buffer.from(b64Payload, "base64url").toString("utf-8");
    const enc = new TextEncoder();
    const data = enc.encode(payloadStr);

    const sigBytes = new Uint8Array(
      sigHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    );

    const key = await getCryptoKey();
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes, data);
    if (!valid) return null;

    const parsed = JSON.parse(payloadStr);
    if (parsed.exp && parsed.exp < Date.now()) return null;

    return {
      id: parsed.id,
      name: parsed.name,
      email: parsed.email,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;

  if (!isPostgresUrlConfigured()) {
    return session;
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!dbUser) {
      return null;
    }
    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role as SessionUser["role"],
    };
  } catch {
    return session;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const cookieStore = await cookies();
  const token = await createSessionToken(user);
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
