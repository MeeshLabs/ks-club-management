import type { RouteRecordRaw } from "vue-router";

export const reportsRoutes: RouteRecordRaw[] = [
  { path: "reports", component: () => import("./pages/ReportsPage.vue"), meta: { needs: "members.manage" } },
];
