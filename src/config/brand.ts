export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
  founderName: process.env.NEXT_PUBLIC_FOUNDER_NAME || "Krishna Chaurasiya",
  supportEmail: process.env.SUPPORT_EMAIL?.trim() || "",
} as const;
