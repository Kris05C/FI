import { Role } from "@/types";

export const ROLES = {
  LEARNER: "LEARNER",
  CONTENT_MANAGER: "CONTENT_MANAGER",
  ADMIN: "ADMIN",
} as const;

export function canAccessAdmin(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN || role === ROLES.CONTENT_MANAGER;
}

export function canManageCourses(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN || role === ROLES.CONTENT_MANAGER;
}

export function canManageRefunds(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canViewFinancialAnalytics(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canManageOrders(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canManageTickets(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canViewAuditLogs(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canManageUsers(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}

export function canManagePlans(role?: string | null): boolean {
  if (!role) return false;
  return role === ROLES.ADMIN;
}
