import { randomBytes } from "node:crypto";

/**
 * "name": "Supun Batagoda" -> "supun_@123" (the club's current scheme; predictable, so the
 * forced change at first login and the 7-day invite expiry matter).
 * "random": a one-time password to hand to the member (recommended).
 */
export function initialPassword(name: string, mode: "name" | "random"): string {
  if (mode === "random") return randomBytes(9).toString("base64url");
  const first = name.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") || "member";
  return `${first}_@123`;
}
