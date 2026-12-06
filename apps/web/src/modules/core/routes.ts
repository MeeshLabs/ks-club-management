import type { RouteRecordRaw } from "vue-router";
import { featureRoutes } from "../featureRoutes";
import AppShell from "./components/AppShell.vue";

export const coreRoutes: RouteRecordRaw[] = [
  { path: "/login", component: () => import("./pages/LoginPage.vue") },
  { path: "/onboarding/password", component: () => import("./pages/ChangePasswordPage.vue") },
  { path: "/onboarding/profile", component: () => import("./pages/ProfilePage.vue") },
  { path: "/logout", component: () => import("./pages/LogoutPage.vue") },
  {
    path: "/",
    component: AppShell,
    children: [
      ...featureRoutes,
      { path: "settings/profile", component: () => import("./pages/AccountSettingsPage.vue") },
    ],
  },
];
