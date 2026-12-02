import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { exchangeGoogleCode, getGoogleUserInfo } from "@/lib/auth/google";
import { setSessionCookie } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      `${appUrl}/auth/signin?error=google_oauth_failed`
    );
  }

  try {
    // Exchange code for tokens
    const tokens = await exchangeGoogleCode(code);
    if (!tokens) {
      return NextResponse.redirect(
        `${appUrl}/auth/signin?error=google_token_exchange_failed`
      );
    }

    // Get user info from Google
    const googleUser = await getGoogleUserInfo(tokens.accessToken);
    if (!googleUser || !googleUser.email) {
      return NextResponse.redirect(
        `${appUrl}/auth/signin?error=google_user_info_failed`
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

    return NextResponse.redirect(`${appUrl}/dashboard`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      `${appUrl}/auth/signin?error=google_auth_error`
    );
  }
}
