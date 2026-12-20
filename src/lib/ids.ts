import crypto from "crypto";

/**
 * Generates a collision-resistant uppercase public reference ID (e.g. ORD-2026-A3F9C1B2).
 */
export function generatePublicId(prefix: string): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${year}-${suffix}`;
}
