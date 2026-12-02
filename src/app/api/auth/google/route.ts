import { NextResponse } from "next/server";
import { getGoogleAuthUrl, GOOGLE_OAUTH_CONFIG } from "@/lib/auth/google";

export async function GET() {
  if (
    !GOOGLE_OAUTH_CONFIG.clientId ||
    !GOOGLE_OAUTH_CONFIG.clientSecret ||
    GOOGLE_OAUTH_CONFIG.clientId.includes("your-google-client-id")
  ) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.redirect(
      `${appUrl}/auth/signin?error=google_not_configured`
    );
  }
  const url = getGoogleAuthUrl();
  return NextResponse.redirect(url);
}
