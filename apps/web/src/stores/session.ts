import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { api, ApiError, type Me } from "@/lib/api";

export const useSession = defineStore("session", () => {
  const me = ref<Me | null>(null);
  const loaded = ref(false);

  const can = (permission: string) => !!me.value?.permissions.includes(permission);
  const isStaff = computed(() => can("dashboard.club.read"));

  async function load() {
    try {
      me.value = await api<Me>("/me");
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 401) throw e;
      me.value = null;
    }
    loaded.value = true;
  }
  async function ensureLoaded() {
    if (!loaded.value) await load();
  }
  async function login(username: string, password: string) {
    me.value = await api<Me>("/auth/login", { method: "POST", body: { username, password } });
    loaded.value = true;
  }
  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      // Always clear local authentication state, even if the API is unavailable.
      me.value = null;
      loaded.value = true;
    }
  }

  return { me, loaded, can, isStaff, load, ensureLoaded, login, logout };
});
