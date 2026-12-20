export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
  legalName:
    process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME?.trim() ||
    process.env.NEXT_PUBLIC_BRAND_NAME ||
    "Fi",
  gstin: process.env.NEXT_PUBLIC_BUSINESS_GSTIN?.trim() || "",
  businessAddress: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS?.trim() || "",
  founderName: process.env.NEXT_PUBLIC_FOUNDER_NAME || "Krishna Chaurasiya",
  supportEmail: process.env.SUPPORT_EMAIL?.trim() || "",
} as const;
