import type { RouteRecordRaw } from "vue-router";

export const monthCloseRoutes: RouteRecordRaw[] = [
  { path: "month-close", component: () => import("./pages/MonthClosePage.vue"), meta: { needs: "months.close" } },
];
