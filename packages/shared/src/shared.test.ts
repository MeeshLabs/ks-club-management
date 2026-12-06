import { describe, expect, it } from "vitest";
import { allocateOldestFirst, can, formatLkr, fromCents, normalizeLkWhatsapp, permissionsForRoles, toCents } from "./index";

describe("normalizeLkWhatsapp", () => {
  it.each([
    ["0771234567", "94771234567"],
    ["+94 77 123 4567", "94771234567"],
    ["94771234567", "94771234567"],
    ["0094771234567", "94771234567"],
    ["771234567", "94771234567"],
  ])("%s -> %s", (input, out) => expect(normalizeLkWhatsapp(input)).toBe(out));

  it("rejects landlines and junk", () => {
    expect(() => normalizeLkWhatsapp("0112345678")).toThrow();
    expect(() => normalizeLkWhatsapp("abc")).toThrow();
  });
});

describe("money", () => {
  it("round-trips", () => {
    expect(toCents("4,000.50")).toBe(400050);
    expect(fromCents(400050)).toBe("4000.50");
    expect(toCents(2500)).toBe(250000);
  });
  it("formats rupees", () => {
    expect(formatLkr(400000)).toBe("Rs. 4,000");
    expect(formatLkr(400050)).toBe("Rs. 4,000.50");
    expect(formatLkr(-250000)).toBe("-Rs. 2,500");
  });
});

describe("permissions", () => {
  it("matches the plan matrix", () => {
    expect(can(permissionsForRoles(["member"]), "dashboard.club.read")).toBe(false);
    expect(can(permissionsForRoles(["editor"]), "payments.write")).toBe(true);
    expect(can(permissionsForRoles(["editor"]), "dashboard.club.read")).toBe(false);
    expect(can(permissionsForRoles(["moderator"]), "reminders.send")).toBe(true);
    expect(can(permissionsForRoles(["moderator"]), "payments.write")).toBe(false);
    expect(can(permissionsForRoles(["admin"]), "admin.manage")).toBe(false);
    expect(can(permissionsForRoles(["super_admin"]), "admin.manage")).toBe(true);
  });
});

describe("allocateOldestFirst", () => {
  const charges = [
    { chargeId: "oct", period: "2026-10", outstanding: 400000 },
    { chargeId: "sep", period: "2026-09", outstanding: 250000 },
    { chargeId: "nov", period: "2026-11", outstanding: 400000 },
  ];
  it("pays the oldest month first", () => {
    const r = allocateOldestFirst(charges, 300000);
    expect(r.allocations).toEqual([
      { chargeId: "sep", amount: 250000 },
      { chargeId: "oct", amount: 50000 },
    ]);
    expect(r.credit).toBe(0);
  });
  it("keeps overpayment as credit", () => {
    const r = allocateOldestFirst(charges, 1200000);
    expect(r.allocations.reduce((s, a) => s + a.amount, 0)).toBe(1050000);
    expect(r.credit).toBe(150000);
  });
  it("handles no open charges", () => {
    expect(allocateOldestFirst([], 100000)).toEqual({ allocations: [], credit: 100000 });
  });
});
