"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";
import { Lock, Mail, AlertCircle } from "lucide-react";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" fillRule="evenodd">
        <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
        <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
        <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
        <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
      </g>
    </svg>
  );
}

function getSafeRedirect(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));

  useEffect(() => {
    const oauthError = searchParams.get("error");
    if (oauthError) {
      const messages: Record<string, string> = {
        google_not_configured: "Google sign-in is not configured in this environment. Please sign in with email and password.",
        google_oauth_failed: "Google sign-in was cancelled or failed.",
        google_token_exchange_failed: "Could not complete Google sign-in. Please try again.",
        google_user_info_failed: "Could not retrieve Google account info.",
        google_email_unverified: "Your Google account email must be verified before signing in.",
        google_auth_error: "An unexpected error occurred with Google sign-in.",
        database_not_configured: "Database is not configured. Please verify DATABASE_URL.",
        auth_secret_not_configured: "Server session secret (AUTH_SECRET) is not configured.",
      };
      const id = requestAnimationFrame(() => {
        setError(messages[oauthError] || "Authentication failed. Please try again.");
      });
      return () => cancelAnimationFrame(id);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to sign in");

      if (redirectTarget) {
        router.push(redirectTarget);
      } else if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setGoogleLoading(true);
    window.location.href = redirectTarget
      ? `/api/auth/google?redirect=${encodeURIComponent(redirectTarget)}`
      : "/api/auth/google";
  };

  const signUpHref = redirectTarget
    ? `/auth/signup?redirect=${encodeURIComponent(redirectTarget)}`
    : "/auth/signup";

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="absolute inset-0 opacity-35 pointer-events-none">
        <Ambient3DCanvas variant="indigo" />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10 animate-cinema">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-400 flex items-center justify-center font-black font-display text-2xl text-white mx-auto shadow-lg animate-pulse-glow animate-float">
            Fi
          </div>
          <h1 className="mt-5 text-3xl font-extrabold font-display text-white tracking-tight">
            Welcome back to <span className="gradient-text">Fi</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            New here?{" "}
            <Link href={signUpHref} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Create a learner account
            </Link>
          </p>
        </div>

        <Tilt3DCard intensity={4} className="rounded-2xl">
          <Card className="border-slate-800/80 glass-panel border-scan">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Sign in to your account</CardTitle>
              <CardDescription>
                Access your courses, AI tools, and dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center text-sm text-rose-400 animate-fade-in">
                  <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading}
                className="btn-google"
                aria-label="Sign in with Google"
              >
                {googleLoading ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                <span>{googleLoading ? "Redirecting…" : "Continue with Google"}</span>
              </button>

              <div className="relative flex items-center">
                <div className="flex-1 border-t border-slate-700" />
                <span className="px-3 text-xs text-slate-500 uppercase tracking-wider">or</span>
                <div className="flex-1 border-t border-slate-700" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-slate-950/90 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-300">
                      Password
                    </label>
                    <Link
                      href="/auth/forgot-password"
                      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/90 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  loading={loading}
                  className="w-full btn-primary-glow btn-shimmer"
                >
                  Sign In
                </Button>
              </form>

              <p className="text-center text-xs text-slate-500">
                By signing in, you agree to our{" "}
                <Link href="/legal/terms" className="text-indigo-400 hover:underline">Terms of Service</Link>
                {" "}and{" "}
                <Link href="/legal/privacy" className="text-indigo-400 hover:underline">Privacy Policy</Link>.
              </p>
            </CardContent>
          </Card>
        </Tilt3DCard>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
