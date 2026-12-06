import { createRouter, createWebHistory } from "vue-router";
import { guardRedirect } from "@/modules/core/utils/guard";
import { useSession } from "@/modules/core/store/session";
import { coreRoutes } from "@/modules/core/routes";

export const router = createRouter({
  history: createWebHistory(),
  routes: coreRoutes,
});

router.beforeEach(async (to) => {
  const session = useSession();
  await session.ensureLoaded();
  const redirect = guardRedirect(session.me, to.path);
  if (redirect) return redirect;
  const needs = to.meta.needs as string | undefined;
  if (needs && !session.can(needs)) return "/";
});
