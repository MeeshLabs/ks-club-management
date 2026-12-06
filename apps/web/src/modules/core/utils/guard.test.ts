import { describe, expect, it } from "vitest";
import type { Me } from "../types/auth";
import { guardRedirect } from "./guard";

const me = (over: Partial<Me> = {}): Me => ({
  id: "1", displayName: "T", whatsapp: "94771234567", email: null, roles: ["member"], permissions: ["self.read"],
  mustChangePassword: false, profileCompleted: true, memberId: null, ...over,
});

describe("guardRedirect", () => {
  it("sends visitors to login", () => {
    expect(guardRedirect(null, "/")).toBe("/login");
    expect(guardRedirect(null, "/login")).toBeNull();
  });
  it("forces the password change first, then the profile", () => {
    expect(guardRedirect(me({ mustChangePassword: true }), "/")).toBe("/onboarding/password");
    expect(guardRedirect(me({ mustChangePassword: true }), "/onboarding/password")).toBeNull();
    expect(guardRedirect(me({ profileCompleted: false }), "/")).toBe("/onboarding/profile");
  });
  it("keeps finished users out of the onboarding screens", () => {
    expect(guardRedirect(me(), "/login")).toBe("/");
    expect(guardRedirect(me(), "/onboarding/password")).toBe("/");
    expect(guardRedirect(me(), "/")).toBeNull();
  });
});
