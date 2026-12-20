import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import {
  exchangeGoogleCode,
  getGoogleUserInfo,
  resolveGoogleAppUrl,
} from "@/lib/auth/google";
import { setSessionCookie } from "@/lib/auth/session";

function timingSafeStateEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSafeRedirect(raw: string | undefined): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export async function GET(req: NextRequest) {
  const appUrl = resolveGoogleAppUrl(req.nextUrl.origin);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const returnedState = searchParams.get("state");
  const expectedState = req.cookies.get("fi_oauth_state")?.value;
  const postAuthRedirect = getSafeRedirect(req.cookies.get("fi_oauth_redirect")?.value);

  const redirectWithClearedState = (url: string) => {
    const res = NextResponse.redirect(url);
    res.cookies.delete("fi_oauth_state");
    res.cookies.delete("fi_oauth_redirect");
    return res;
  };

  if (
    error ||
    !code ||
    !returnedState ||
    !expectedState ||
    !timingSafeStateEqual(returnedState, expectedState)
  ) {
    return redirectWithClearedState(
      `${appUrl}/auth/signin?error=google_oauth_failed`
    );
  }

  try {
    // Exchange code for tokens
    const tokens = await exchangeGoogleCode(code, req.nextUrl.origin);
    if (!tokens) {
      return redirectWithClearedState(
        `${appUrl}/auth/signin?error=google_token_exchange_failed`
      );
    }

    // Get user info from Google
    const googleUser = await getGoogleUserInfo(tokens.accessToken);
    if (!googleUser || !googleUser.email) {
      return redirectWithClearedState(
        `${appUrl}/auth/signin?error=google_user_info_failed`
      );
    }

    if (!googleUser.verifiedEmail) {
      return redirectWithClearedState(
        `${appUrl}/auth/signin?error=google_email_unverified`
      );
    }

    // Find or create user in DB
    let user = await prisma.user.findUnique({
      where: { email: googleUser.email.toLowerCase() },
    });

    if (user) {
      // Update google ID if not set
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: googleUser.id,
            avatarUrl: user.avatarUrl || googleUser.picture || null,
            emailVerifiedAt: user.emailVerifiedAt || new Date(),
          },
        });
      }
    } else {
      // Create new user via Google
      user = await prisma.user.create({
        data: {
          email: googleUser.email.toLowerCase(),
          name: googleUser.name,
          passwordHash: "", // No password for Google users
          googleId: googleUser.id,
          avatarUrl: googleUser.picture || null,
          role: "LEARNER",
          emailVerifiedAt: new Date(),
        },
      });
    }

    // Set session cookie
    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as any,
    });

    return redirectWithClearedState(`${appUrl}${postAuthRedirect || "/dashboard"}`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return redirectWithClearedState(
      `${appUrl}/auth/signin?error=google_auth_error`
    );
  }
}
