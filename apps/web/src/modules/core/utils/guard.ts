import type { Me } from "../types/auth";

export const LOGIN = "/login";
export const PASSWORD_STEP = "/onboarding/password";
export const PROFILE_STEP = "/onboarding/profile";

/**
 * Where should this visitor be? Returns a path to redirect to, or null to let them through.
 * (The API enforces the same rules; this just gives a smooth experience.)
 */
export function guardRedirect(me: Me | null, path: string): string | null {
  if (!me) return path === LOGIN ? null : LOGIN;
  if (me.mustChangePassword) return path === PASSWORD_STEP ? null : PASSWORD_STEP;
  if (!me.profileCompleted) return path === PROFILE_STEP ? null : PROFILE_STEP;
  if (path === LOGIN || path === PASSWORD_STEP || path === PROFILE_STEP) return "/";
  return null;
}
