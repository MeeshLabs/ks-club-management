import { api, type Me } from "./apiClient";
import type { AccountSettingsInput } from "@ks/shared";

export const authService = {
  me: () => api<Me>("/me"),
  login: (username: string, password: string) => api<Me>("/auth/login", { method: "POST", body: { username, password } }),
  logout: () => api("/auth/logout", { method: "POST" }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api("/auth/change-password", { method: "POST", body }),
  updateProfile: (body: unknown) => api("/auth/profile", { method: "PATCH", body }),
  updateAccountSettings: (body: AccountSettingsInput) => api("/auth/account-settings", { method: "PATCH", body }),
};
