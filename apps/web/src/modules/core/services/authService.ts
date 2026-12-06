import { api, type Me } from "./apiClient";

export const authService = {
  me: () => api<Me>("/me"),
  login: (username: string, password: string) => api<Me>("/auth/login", { method: "POST", body: { username, password } }),
  logout: () => api("/auth/logout", { method: "POST" }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api("/auth/change-password", { method: "POST", body }),
  updateProfile: (body: unknown) => api("/auth/profile", { method: "PATCH", body }),
};
