import type { RouteRecordRaw } from "vue-router";

export const membersRoutes: RouteRecordRaw[] = [
  { path: "members", component: () => import("./pages/MembersPage.vue"), meta: { needs: "dashboard.club.read" } },
];
