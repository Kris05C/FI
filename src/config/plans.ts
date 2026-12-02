// Central config for plan slugs and billing interval constants.
// Import from here instead of hardcoding strings in pages.

export const PLAN_SLUGS = {
  FREE: "free",
  STARTER: "starter",
  PRO: "pro",
  PROFESSIONAL: "professional",
  TEAM: "team",
} as const;

export const BILLING_INTERVALS = {
  MONTHLY: "MONTHLY",
  YEARLY: "YEARLY",
} as const;

export type BillingInterval = keyof typeof BILLING_INTERVALS;
export type PlanSlug = (typeof PLAN_SLUGS)[keyof typeof PLAN_SLUGS];
