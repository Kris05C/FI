/**
 * Converts integer paise into formatted INR string.
 * Example: 499900 -> "₹4,999" (or "₹4,999.50" if paise non-zero)
 */
export function formatPaise(paise: number, forceDecimals = false): string {
  const rupees = paise / 100;
  if (!forceDecimals && paise % 100 === 0) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(rupees);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

/**
 * Masks a UPI ID: "alexander@oksbi" -> "ale***@oksbi"
 */
export function maskUpi(upi: string): string {
  if (!upi || !upi.includes("@")) return "upi***@provider";
  const [user, handle] = upi.split("@");
  if (user.length <= 3) return `${user[0]}***@${handle}`;
  return `${user.slice(0, 3)}***@${handle}`;
}

/**
 * Masks card number: "•••• 4242"
 */
export function maskCard(last4: string): string {
  return `•••• ${last4.slice(-4)}`;
}

/**
 * Formats date and time with standard Indian Standard Time / local format
 */
export function formatDateTime(dateInput: Date | string | number): string {
  const d = new Date(dateInput);
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function formatDate(dateInput: Date | string | number): string {
  const d = new Date(dateInput);
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(d);
}

/**
 * Escapes CSV cells and neutralizes spreadsheet formula injection prefixes.
 */
export function formatCsvCell(value: string | number | boolean): string {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n") || safe.includes("\r")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
