import crypto from "crypto";
import { NextResponse } from "next/server";
import { getGoogleAuthUrl, GOOGLE_OAUTH_CONFIG } from "@/lib/auth/google";

export async function GET() {
  if (
    !GOOGLE_OAUTH_CONFIG.clientId ||
    !GOOGLE_OAUTH_CONFIG.clientSecret ||
    GOOGLE_OAUTH_CONFIG.clientId.includes("your-google-client-id") ||
    GOOGLE_OAUTH_CONFIG.clientSecret.includes("your-google-client-secret")
  ) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.redirect(
      `${appUrl}/auth/signin?error=google_not_configured`
    );
  }
  const state = crypto.randomBytes(24).toString("hex");
  const url = getGoogleAuthUrl(state);
  const response = NextResponse.redirect(url);
  response.cookies.set("fi_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
