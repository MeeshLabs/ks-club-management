import type { RouteRecordRaw } from "vue-router";

export const expensesRoutes: RouteRecordRaw[] = [
  { path: "expenses", component: () => import("./pages/ExpensesPage.vue"), meta: { needs: "expenses.write" } },
];
