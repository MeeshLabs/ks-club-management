import type { RouteRecordRaw } from "vue-router";

export const paymentsRoutes: RouteRecordRaw[] = [
  { path: "payments", component: () => import("./pages/PaymentsPage.vue"), meta: { needs: "payments.write" } },
];
