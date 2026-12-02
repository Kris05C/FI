export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Fi",
  founderName: process.env.NEXT_PUBLIC_FOUNDER_NAME || "Krishna Chaurasiya",
  founderEmail:
    process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "chaurasiyakrishn05@gmail.com",
  founderPhone: process.env.NEXT_PUBLIC_FOUNDER_PHONE || "+91 7559315089",
  founderPhoneRaw: process.env.NEXT_PUBLIC_FOUNDER_PHONE_RAW || "7559315089",
  // CFO — receives all support tickets alongside CEO
  cfoEmail: process.env.CFO_EMAIL || "edeathshree27@gmail.com",
  cfoName: process.env.CFO_NAME || "Shree",
} as const;
