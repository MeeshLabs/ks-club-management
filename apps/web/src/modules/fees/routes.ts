import type { RouteRecordRaw } from "vue-router";

export const feesRoutes: RouteRecordRaw[] = [
  { path: "my", component: () => import("./pages/MyFeesPage.vue") },
];
