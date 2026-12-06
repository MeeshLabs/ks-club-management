import { api } from "../../core/services/apiClient";
import type { ClubDashboard, MemberDashboard } from "../types/dashboard";

export const dashboardService = {
  member: () => api<MemberDashboard>("/dashboard/me"),
  club: () => api<ClubDashboard>("/dashboard/club"),
};
