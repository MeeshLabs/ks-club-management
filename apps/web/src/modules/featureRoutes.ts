import type { RouteRecordRaw } from "vue-router";
import { dashboardRoutes } from "./dashboard/routes";
import { expensesRoutes } from "./expenses/routes";
import { feesRoutes } from "./fees/routes";
import { membersRoutes } from "./members/routes";
import { monthCloseRoutes } from "./month-close/routes";
import { paymentsRoutes } from "./payments/routes";
import { reportsRoutes } from "./reports/routes";

export const featureRoutes: RouteRecordRaw[] = [
  ...dashboardRoutes,
  ...feesRoutes,
  ...paymentsRoutes,
  ...expensesRoutes,
  ...membersRoutes,
  ...monthCloseRoutes,
  ...reportsRoutes,
];
