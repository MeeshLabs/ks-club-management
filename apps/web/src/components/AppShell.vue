<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import { useSession } from "@/stores/session";

const session = useSession();
const router = useRouter();

const nav = [
  { to: "/", label: "Dashboard", needs: "self.read" },
  { to: "/my", label: "My fees", needs: "self.read" },
  { to: "/payments", label: "Payments", needs: "payments.write" },
  { to: "/expenses", label: "Expenses", needs: "expenses.write" },
  { to: "/members", label: "Members", needs: "dashboard.club.read" },
  { to: "/month-close", label: "Month close", needs: "months.close" },
  { to: "/reports", label: "Reports", needs: "members.manage" },
];
const visible = computed(() => nav.filter((n) => session.can(n.needs)));

async function signOut() {
  await session.logout();
  router.push("/login");
}
</script>

<template>
  <div class="shell">
    <nav>
      <strong>KS Badminton</strong>
      <RouterLink v-for="n in visible" :key="n.to" :to="n.to">{{ n.label }}</RouterLink>
      <button class="signout" @click="signOut">Sign out</button>
    </nav>
    <main class="page"><RouterView /></main>
  </div>
</template>

<style scoped>
.shell { display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; }
nav { background: var(--ks-navy); color: #fff; padding: 1rem; display: grid; align-content: start; gap: 0.5rem; }
nav a { color: inherit; text-decoration: none; padding: 0.5rem 0.75rem; border-radius: 6px; }
nav a:hover, nav a.router-link-exact-active { background: rgba(255, 255, 255, 0.15); }
.signout { margin-top: 1rem; background: none; border: 1px solid rgba(255,255,255,.4); color: #fff; padding: .5rem; border-radius: 6px; cursor: pointer; }
@media (max-width: 720px) {
  .shell { grid-template-columns: 1fr; }
  nav { grid-auto-flow: column; overflow-x: auto; align-content: center; }
}
</style>
