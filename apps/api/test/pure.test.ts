import { describe, expect, it } from "vitest";
import { initialPassword } from "../src/auth/initial-password";
import { MAX_ATTEMPTS, nextLockState } from "../src/auth/lockout";
import { hashPassword, verifyPassword } from "../src/auth/password";
import { hashToken, newSessionToken } from "../src/auth/tokens";

describe("password hashing", () => {
  it("verifies the right password and rejects others", async () => {
    const h = await hashPassword("supun_@123");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("supun_@123", h)).toBe(true);
    expect(await verifyPassword("supun_@124", h)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
  it("salts every hash", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });
});

describe("session tokens", () => {
  it("are unique and hashed deterministically", () => {
    const a = newSessionToken();
    expect(a).not.toBe(newSessionToken());
    expect(hashToken(a)).toBe(hashToken(a));
    expect(hashToken(a)).toHaveLength(64);
  });
});

describe("lockout", () => {
  const now = new Date("2026-12-05T10:00:00Z");
  it("counts attempts, then locks for 15 minutes", () => {
    expect(nextLockState(MAX_ATTEMPTS - 1, now)).toEqual({ failedAttempts: MAX_ATTEMPTS - 1, lockedUntil: null });
    const s = nextLockState(MAX_ATTEMPTS, now);
    expect(s.failedAttempts).toBe(0);
    expect(s.lockedUntil?.toISOString()).toBe("2026-12-05T10:15:00.000Z");
  });
});

describe("initialPassword", () => {
  it("name mode uses the first name", () => {
    expect(initialPassword("Supun Batagoda", "name")).toBe("supun_@123");
    expect(initialPassword("  Nilan (Sam) Hewa", "name")).toBe("nilan_@123");
  });
  it("random mode is unpredictable", () => {
    expect(initialPassword("Supun", "random")).not.toBe(initialPassword("Supun", "random"));
  });
});
