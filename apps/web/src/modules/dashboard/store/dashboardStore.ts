import { defineStore } from "pinia";
import { ref } from "vue";
import { dashboardService } from "../services/dashboardService";
import type { ClubDashboard, MemberDashboard } from "../types/dashboard";

export const useDashboardStore = defineStore("dashboard", () => {
  const mine = ref<MemberDashboard | null>(null);
  const club = ref<ClubDashboard | null>(null);
  const error = ref("");
  const loading = ref(false);

  async function load(isStaff: boolean) {
    loading.value = true;
    error.value = "";
    try {
      if (isStaff) club.value = await dashboardService.club();
      else mine.value = await dashboardService.member();
    } catch (e) {
      error.value = e instanceof Error ? e.message : "Unable to load dashboard.";
    } finally {
      loading.value = false;
    }
  }

  return { mine, club, error, loading, load };
});
