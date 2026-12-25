import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import {
  exchangeGoogleCode,
  getGoogleUserInfo,
  resolveGoogleAppUrl,
} from "@/lib/auth/google";
import {
  setSessionCookie,
  isSessionSecretConfigured,
  isBootstrapAdminEmail,
} from "@/lib/auth/session";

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

    if (!isPostgresUrlConfigured()) {
      return redirectWithClearedState(
        `${appUrl}/auth/signin?error=database_not_configured`
      );
    }

    if (!isSessionSecretConfigured()) {
      return redirectWithClearedState(
        `${appUrl}/auth/signin?error=auth_secret_not_configured`
      );
    }

    // Find or create user in DB
    const cleanEmail = googleUser.email.toLowerCase();
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (user) {
      const shouldPromote =
        user.role !== "ADMIN" &&
        isBootstrapAdminEmail(cleanEmail) &&
        (await prisma.user.count({ where: { role: "ADMIN" } })) === 0;

      // Update google ID or bootstrap admin if needed
      if (!user.googleId || shouldPromote) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: user.googleId || googleUser.id,
            avatarUrl: user.avatarUrl || googleUser.picture || null,
            emailVerifiedAt: user.emailVerifiedAt || new Date(),
            ...(shouldPromote ? { role: "ADMIN" } : {}),
          },
        });
      }
    } else {
      let initialRole: "LEARNER" | "ADMIN" = "LEARNER";
      if (isBootstrapAdminEmail(cleanEmail)) {
        const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
        if (adminCount === 0) {
          initialRole = "ADMIN";
        }
      }

      // Create new user via Google
      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          name: googleUser.name,
          passwordHash: "", // No password for Google users
          googleId: googleUser.id,
          avatarUrl: googleUser.picture || null,
          role: initialRole,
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
