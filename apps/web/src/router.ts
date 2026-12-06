import { createRouter, createWebHistory } from "vue-router";
import { guardRedirect } from "@/lib/guard";
import { useSession } from "@/stores/session";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: () => import("@/views/LoginView.vue") },
    { path: "/onboarding/password", component: () => import("@/views/ChangePasswordView.vue") },
    { path: "/onboarding/profile", component: () => import("@/views/ProfileView.vue") },
    {
      path: "/",
      component: () => import("@/components/AppShell.vue"),
      children: [
        { path: "", component: () => import("@/views/DashboardView.vue") },
        { path: "my", component: () => import("@/views/MyFeesView.vue") },
        { path: "payments", component: () => import("@/views/PaymentsView.vue"), meta: { needs: "payments.write" } },
        { path: "expenses", component: () => import("@/views/ExpensesView.vue"), meta: { needs: "expenses.write" } },
        { path: "members", component: () => import("@/views/MembersView.vue"), meta: { needs: "dashboard.club.read" } },
        { path: "month-close", component: () => import("@/views/MonthCloseView.vue"), meta: { needs: "months.close" } },
        { path: "reports", component: () => import("@/views/ReportsView.vue"), meta: { needs: "members.manage" } },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const session = useSession();
  await session.ensureLoaded();
  const redirect = guardRedirect(session.me, to.path);
  if (redirect) return redirect;
  const needs = to.meta.needs as string | undefined;
  if (needs && !session.can(needs)) return "/";
});
