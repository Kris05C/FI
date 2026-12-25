/**
 * Validates external URLs for embeds/videos (only http/https).
 */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Validates course thumbnail URLs: allows https/http URLs or root-relative local asset paths.
 */
export function isSafeThumbnailUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return isSafeHttpUrl(trimmed);
}
