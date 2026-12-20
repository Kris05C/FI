import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getGoogleAuthUrl, GOOGLE_OAUTH_CONFIG } from "@/lib/auth/google";

function getSafeRedirect(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export async function GET(req: NextRequest) {
  if (
    !GOOGLE_OAUTH_CONFIG.clientId ||
    !GOOGLE_OAUTH_CONFIG.clientSecret ||
    GOOGLE_OAUTH_CONFIG.clientId.includes("your-google-client-id") ||
    GOOGLE_OAUTH_CONFIG.clientSecret.includes("your-google-client-secret")
  ) {
    return NextResponse.redirect(
      new URL("/auth/signin?error=google_not_configured", req.url)
    );
  }
  const state = crypto.randomBytes(24).toString("hex");
  const safeRedirect = getSafeRedirect(req.nextUrl.searchParams.get("redirect"));
  const url = getGoogleAuthUrl(state);
  const response = NextResponse.redirect(url);
  response.cookies.set("fi_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  if (safeRedirect) {
    response.cookies.set("fi_oauth_redirect", safeRedirect, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
  }
  return response;
}
