import { computed, ref } from "vue";

type Theme = "light" | "dark";
const STORAGE_KEY = "ksbc-theme";
const isDark = ref(false);
let initialized = false;

function applyTheme(theme: Theme, persist = false) {
  if (typeof document === "undefined") return;
  isDark.value = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark.value);
  document.documentElement.style.colorScheme = theme;
  if (persist) window.localStorage.setItem(STORAGE_KEY, theme);
}

export function initializeTheme() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const saved = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
  const theme = saved === "light" || saved === "dark"
    ? saved
    : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(theme);
}

export function useTheme() {
  initializeTheme();
  const isDarkMode = computed(() => isDark.value);

  function toggleTheme() {
    applyTheme(isDark.value ? "light" : "dark", true);
  }

  return { isDarkMode, toggleTheme };
}
