export type Role = "LEARNER" | "CONTENT_MANAGER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type RefundStatus =
  | "requested"
  | "under_review"
  | "approved"
  | "processing"
  | "partially_refunded"
  | "refunded"
  | "rejected"
  | "failed";

export type SubscriptionStatus = "ACTIVE" | "PAST_DUE" | "CANCELED";

export type BillingInterval = "MONTHLY" | "YEARLY";

/** Difficulty level of a course */
export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";

/** Available course categories */
export type CourseCategory =
  | "Artificial Intelligence"
  | "Cloud & DevOps"
  | "Frontend Engineering"
  | "Data Engineering"
  | "Cybersecurity"
  | "Mobile Development"
  | "Backend Systems";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface PlanConfig {
  id: string;
  slug: string;
  name: string;
  description: string;
  monthlyPricePaise: number;
  yearlyPricePaise: number;
  monthlyQuotaUnits: number;
  popular: boolean;
  features: string[];
}
