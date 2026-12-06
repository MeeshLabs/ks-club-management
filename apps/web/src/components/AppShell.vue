<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import { Button } from "@meeshlabs/foundation";
import { useSession } from "@/stores/session";

const session = useSession();
const router = useRouter();
const signingOut = ref(false);

const nav = [
  { to: "/", label: "Dashboard", needs: "self.read", icon: "▦" },
  { to: "/my", label: "My fees", needs: "self.read", icon: "₹" },
  { to: "/payments", label: "Payments", needs: "payments.write", icon: "↗" },
  { to: "/expenses", label: "Expenses", needs: "expenses.write", icon: "↘" },
  { to: "/members", label: "Members", needs: "dashboard.club.read", icon: "♙" },
  { to: "/month-close", label: "Month close", needs: "months.close", icon: "◷" },
  { to: "/reports", label: "Reports", needs: "members.manage", icon: "▤" },
];
const visible = computed(() => nav.filter((n) => session.can(n.needs)));

async function signOut() {
  if (signingOut.value) return;
  signingOut.value = true;
  try {
    await session.logout();
  } catch (error) {
    // The server may be unavailable; local auth has still been cleared.
    console.error("Sign out request failed", error);
  } finally {
    await router.replace("/login");
    signingOut.value = false;
  }
}
</script>

<template>
  <div class="shell">
    <aside class="sidebar">
      <RouterLink class="brand" to="/" aria-label="KS Badminton home">
        <span class="brand-mark">KS</span>
        <span class="brand-name">KS Badminton<small>Club portal</small></span>
      </RouterLink>

      <div class="nav-label">WORKSPACE</div>
      <nav class="nav-list" aria-label="Main navigation">
        <RouterLink v-for="n in visible" :key="n.to" :to="n.to" class="nav-link">
          <span class="nav-icon" aria-hidden="true">{{ n.icon }}</span>
          <span>{{ n.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-bottom">
        <div class="user-card">
          <span class="avatar">{{ session.me?.displayName?.slice(0, 1) ?? "K" }}</span>
          <span class="user-copy"><strong>{{ session.me?.displayName }}</strong><small>{{ session.me?.roles?.[0] ?? "Member" }}</small></span>
        </div>
        <Button type="secondary" class="signout" :is-disabled="signingOut" @click="signOut">
          <span aria-hidden="true">↪</span> {{ signingOut ? "Signing out…" : "Sign out" }}
        </Button>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar"><div class="topbar-caption">KS BADMINTON CLUB</div><div class="topbar-user">{{ session.me?.displayName }}</div></header>
      <div class="page"><RouterView /></div>
    </main>
  </div>
</template>

<style scoped>
.shell { min-height: 100vh; display: grid; grid-template-columns: 252px minmax(0, 1fr); background: var(--foundation-color-background-subtle, #f5f7fa); }
.sidebar { display: flex; flex-direction: column; min-height: 100vh; padding: 1.25rem 1rem 1rem; color: var(--foundation-color-text-inverse, #fff); background: var(--foundation-color-background-brand, #153e68); }
.brand { display: flex; align-items: center; gap: .75rem; padding: .25rem .5rem 1.75rem; color: inherit; text-decoration: none; }
.brand-mark { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: #fff; color: #173f66; font-weight: 800; letter-spacing: -.04em; }
.brand-name { display: grid; gap: .15rem; font-weight: 700; font-size: .92rem; }
.brand-name small { color: rgba(255,255,255,.65); font-size: .72rem; font-weight: 400; }
.nav-label { padding: 0 .7rem .6rem; color: rgba(255,255,255,.55); font-size: .65rem; font-weight: 700; letter-spacing: .12em; }
.nav-list { display: grid; gap: .3rem; }
.nav-link { display: flex; align-items: center; gap: .8rem; padding: .72rem .75rem; border-radius: 9px; color: rgba(255,255,255,.76); text-decoration: none; font-size: .88rem; transition: background .15s ease, color .15s ease; }
.nav-link:hover { color: #fff; background: rgba(255,255,255,.09); }
.nav-link.router-link-exact-active { color: #fff; background: rgba(255,255,255,.17); box-shadow: inset 3px 0 #7dd3c7; }
.nav-icon { width: 1.2rem; text-align: center; font-size: 1.05rem; }
.sidebar-bottom { margin-top: auto; display: grid; gap: .8rem; }
.user-card { display: flex; align-items: center; gap: .65rem; padding: .7rem .5rem; border-top: 1px solid rgba(255,255,255,.16); }
.avatar { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; color: #153e68; background: #d8ece8; font-weight: 700; }
.user-copy { min-width: 0; display: grid; gap: .15rem; }
.user-copy strong { overflow: hidden; color: #fff; font-size: .78rem; text-overflow: ellipsis; white-space: nowrap; }
.user-copy small { color: rgba(255,255,255,.6); font-size: .68rem; text-transform: capitalize; }
.signout { width: 100%; justify-content: flex-start; gap: .65rem; color: #fff; border-color: rgba(255,255,255,.24); background: transparent; }
.signout:hover:not(:disabled) { background: rgba(255,255,255,.1); }
.main-area { min-width: 0; }
.topbar { height: 64px; display: flex; align-items: center; justify-content: space-between; padding: 0 clamp(1rem, 3vw, 2.5rem); border-bottom: 1px solid var(--foundation-color-border-subtle, #e4e8ee); background: var(--foundation-color-background, #fff); }
.topbar-caption { color: var(--foundation-color-text-subtle, #687586); font-size: .7rem; font-weight: 700; letter-spacing: .1em; }
.topbar-user { color: var(--foundation-color-text, #263445); font-size: .82rem; font-weight: 600; }
.page { max-width: 1200px; margin: 0 auto; padding: clamp(1.25rem, 3vw, 2.5rem); }
@media (max-width: 760px) { .shell { grid-template-columns: 1fr; } .sidebar { min-height: auto; padding: .75rem; } .brand { padding: .2rem .4rem .8rem; } .nav-label, .sidebar-bottom, .topbar { display: none; } .nav-list { display: flex; gap: .25rem; overflow-x: auto; } .nav-link { flex: 0 0 auto; gap: .4rem; padding: .6rem .65rem; font-size: .8rem; } .nav-icon { display: none; } .page { padding: 1rem; } }
</style>
