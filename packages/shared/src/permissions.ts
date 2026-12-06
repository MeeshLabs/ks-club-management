/**
 * Permissions are the real unit of access control; roles are named bundles.
 * The API checks permissions on every request (see apps/api/src/auth).
 * Keep this file in sync with the matrix in the plan document.
 */
export const PERMISSIONS = [
  "self.read", // own fees, payments, pending amount, profile
  "dashboard.club.read", // club dashboard and every member's dues
  "payments.write", // record / void member payments
  "expenses.write", // record / void expenses, prizes and other club income
  "charges.manage", // fee tiers, generate / adjust charges
  "members.manage", // add, edit, deactivate members; reset passwords; import
  "reminders.send", // build reminder list, send reminders
  "months.close", // close a month, set opening balance
  "admin.manage", // roles, audit log, export all data
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLES = ["super_admin", "admin", "moderator", "editor", "member"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  super_admin: PERMISSIONS,
  admin: PERMISSIONS.filter((p) => p !== "admin.manage"),
  moderator: ["self.read", "dashboard.club.read", "reminders.send"],
  editor: ["self.read", "payments.write", "expenses.write"],
  member: ["self.read"],
};

export function permissionsForRoles(roles: readonly Role[]): Set<Permission> {
  const out = new Set<Permission>();
  for (const r of roles) for (const p of ROLE_PERMISSIONS[r] ?? []) out.add(p);
  return out;
}

export function can(granted: ReadonlySet<Permission> | readonly Permission[], needed: Permission) {
  return Array.isArray(granted) ? granted.includes(needed) : (granted as ReadonlySet<Permission>).has(needed);
}
