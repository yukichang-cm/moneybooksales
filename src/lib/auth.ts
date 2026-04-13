export type UserRole = "admin" | "manager" | "editor" | "marketing" | "pending" | "suspended";

export interface UserProfile {
  id: string;
  display_name: string;
  department: string;
  role: UserRole;
  approved_at: string | null;
  last_login_at: string | null;
}

// Permission check helpers
export function canEditAuthors(role: UserRole): boolean {
  return role === "admin" || role === "editor";
}

export function canDeleteAuthors(role: UserRole): boolean {
  return role === "admin";
}

export function canEditBooks(role: UserRole): boolean {
  return role === "admin" || role === "editor";
}

export function canDeleteBooks(role: UserRole): boolean {
  return role === "admin";
}

export function canRunPrediction(role: UserRole): boolean {
  return role === "admin" || role === "editor";
}

export function canUpdateMetrics(role: UserRole): boolean {
  return role === "admin" || role === "editor" || role === "marketing";
}

export function canManageUsers(role: UserRole): boolean {
  return role === "admin";
}

export function isActiveUser(role: UserRole): boolean {
  return role !== "pending" && role !== "suspended";
}
