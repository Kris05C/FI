import { NextRequest, NextResponse } from "next/server";

/**
 * Extracts the best available client IP address from reverse proxy headers.
 */
export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

/**
 * Checks whether an incoming browser request's Origin matches the application host or NEXT_PUBLIC_APP_URL.
 * Requests without an Origin header (e.g. direct same-origin form or server calls) pass by default.
 */
export function isSameOriginRequest(req: NextRequest): boolean {
  const originHeader = req.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  let originUrl: URL;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  const requestHost =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host")?.trim();
  if (requestHost) {
    allowedHosts.add(requestHost.toLowerCase());
  }

  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configuredAppUrl) {
    try {
      allowedHosts.add(new URL(configuredAppUrl).host.toLowerCase());
    } catch {
      // Ignore malformed env URL
    }
  }

  if (allowedHosts.size === 0) {
    return false;
  }

  return allowedHosts.has(originUrl.host.toLowerCase());
}

/**
 * Returns a 403 NextResponse if the request fails same-origin validation, or null when valid.
 */
export function enforceSameOrigin(req: NextRequest): NextResponse | null {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin state-changing request rejected" },
      { status: 403 }
    );
  }
  return null;
}
