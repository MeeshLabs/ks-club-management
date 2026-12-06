<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { RouterLink, RouterView, useRoute, useRouter } from "vue-router";
import { ButtonIcon, Dropdown, Header, Sidebar } from "@meeshlabs/foundation";
import { useSession } from "../store/session";
import { useSignOut } from "../composables/useSignOut";
import { useTheme } from "../composables/useTheme";

const session = useSession();
const route = useRoute();
const router = useRouter();
const { signOut } = useSignOut();
const { isDarkMode, toggleTheme } = useTheme();
const mobileMenuOpen = ref(false);
const sidebarCollapsed = ref(false);
const isMobileNavigation = useMediaQuery("(max-width: 1023px)");
const navigationExpanded = computed(() => isMobileNavigation.value ? mobileMenuOpen.value : !sidebarCollapsed.value);
const navigationToggleIcon = computed(() => {
  if (isMobileNavigation.value) return mobileMenuOpen.value ? "XCloseIcon" : "Menu01Icon";
  return sidebarCollapsed.value ? "SidebarOpenIcon" : "SidebarClosedIcon";
});

function toggleNavigation() {
  if (isMobileNavigation.value) mobileMenuOpen.value = !mobileMenuOpen.value;
  else sidebarCollapsed.value = !sidebarCollapsed.value;
}

const nav = [
  { to: "/", label: "Dashboard", needs: "self.read" },
  { to: "/my", label: "My fees", needs: "self.read" },
  { to: "/payments", label: "Payments", needs: "payments.write" },
  { to: "/expenses", label: "Expenses", needs: "expenses.write" },
  { to: "/members", label: "Members", needs: "dashboard.club.read" },
  { to: "/month-close", label: "Month close", needs: "months.close" },
  { to: "/reports", label: "Reports", needs: "members.manage" },
];
const visible = computed(() => nav.filter((item) => session.can(item.needs)));
const foundationNavGroups = computed(() => ({
  workspace: {
    label: "Workspace",
    items: visible.value.map(({ to, label }) => ({ to, label })),
  },
}));
const accountMenuItems = computed(() => [
  // { label: "Profile settings", onClick: () => router.push("/settings/profile") },
  { label: "Sign out", onClick: signOut },
]);
const notificationItems = [{ label: "You're all caught up", disabled: true }];

watch(() => route.fullPath, () => { mobileMenuOpen.value = false; });

const logoFull = computed(() => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 40"><rect width="40" height="40" rx="12" fill="#fff"/><text x="20" y="27" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#153e68">KS</text><text x="49" y="18" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="${isDarkMode.value ? "#fff" : "#153e5c"}">KS Badminton</text><text x="49" y="31" font-family="Arial,sans-serif" font-size="9" fill="${isDarkMode.value ? "#d6e4ef" : "#436078"}">Club portal</text></svg>`);
const logoCollapsed = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#fff"/><text x="20" y="27" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#153e68">KS</text></svg>`;
</script>

<template>
  <Sidebar
    class="desktop-navigation"
    :class="{ 'dashboard-route-inactive': route.path !== '/' }"
    variant="navy"
    :nav-groups="foundationNavGroups"
    :logo-full="logoFull"
    :logo-collapsed="logoCollapsed"
    :collapsed="sidebarCollapsed"
  >
    <template #main-content>
      <div class="app-content">
        <Header class="app-header">
          <template #breadcrumbs>
            <div class="header-brand-area">
              <ButtonIcon
                class="navigation-toggle"
                type="tertiary"
                tone="neutral"
                size="medium"
                shape="square"
                :icon="navigationToggleIcon"
                aria-controls="mobile-navigation"
                :aria-label="navigationExpanded ? 'Collapse navigation' : 'Expand navigation'"
                :aria-expanded="navigationExpanded"
                @click="toggleNavigation"
              />
              <RouterLink class="mobile-brand" to="/" aria-label="KS Badminton dashboard">
                <span class="mobile-brand-mark">KS</span><span>KS Badminton Club</span>
              </RouterLink>
              <span class="topbar-caption">KS BADMINTON CLUB</span>
            </div>
          </template>
          <template #actions>
            <ButtonIcon
              class="header-action"
              type="tertiary"
              tone="neutral"
              size="medium"
              shape="square"
              :icon="isDarkMode ? 'MeeshSun01Icon' : 'MeeshMoonIcon'"
              :aria-label="isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'"
              @click="toggleTheme"
            />
            <ButtonIcon
              class="header-action"
              type="tertiary"
              tone="neutral"
              size="medium"
              shape="square"
              icon="Settings01Icon"
              aria-label="Profile settings"
              @click="router.push('/settings/profile')"
            />
            <Dropdown
              class="notification-menu"
              trigger-type="button_icon"
              icon="Bell01Icon"
              type="tertiary"
              tone="neutral"
              size="medium"
              label="Notifications"
              :items="notificationItems"
              align="right"
              position="bottom"
            />
          </template>
          <template #dropdown>
            <Dropdown
              class="profile-menu"
              trigger-type="avatar"
              avatar-type="initials"
              :avatar-initials="session.me?.displayName ?? 'KS'"
              :avatar-alt="`${session.me?.displayName ?? 'Member'} profile menu`"
              :label="session.me?.displayName ?? 'Profile'"
              :items="accountMenuItems"
              size="small"
              align="right"
              position="bottom"
            />
          </template>
        </Header>

        <nav v-if="mobileMenuOpen" id="mobile-navigation" class="mobile-navigation" aria-label="Main navigation">
          <RouterLink v-for="item in visible" :key="item.to" :to="item.to" class="mobile-nav-link">
            {{ item.label }}
          </RouterLink>
        </nav>

        <main class="page-content"><RouterView /></main>
      </div>
    </template>
  </Sidebar>
</template>

<style scoped>
.app-content { min-height: 100vh; min-width: 0; background: var(--background-sunken, #f5f7fa); }
.desktop-navigation :deep(.sidebar), .desktop-navigation :deep(.sidebar-footer) { background-color: var(--ks-nav-background); border-color: var(--ks-nav-border); }
.desktop-navigation :deep(.sidebar-footer) { display: none; }
.desktop-navigation :deep(.navlink-item) { color: var(--ks-nav-text); background-color: transparent; }
.desktop-navigation :deep(.navlink-item:hover:not(.navlink-selected):not(.navlink-disabled)) { color: var(--ks-nav-text); background-color: var(--ks-nav-hover); }
.desktop-navigation :deep(.navlink-selected.navlink-vertical) { color: var(--ks-nav-text); background-color: var(--ks-nav-active); border-color: var(--ks-nav-accent); }
.dashboard-route-inactive :deep(.navlink-item[href="/"].navlink-selected.navlink-vertical) { color: var(--ks-nav-text); background-color: transparent; border-color: transparent; border-left-width: 0; }
.dashboard-route-inactive :deep(.navlink-item[href="/"].navlink-selected.navlink-vertical:hover) { background-color: var(--ks-nav-hover); }
.desktop-navigation :deep(.navlink-icon), .desktop-navigation :deep(.sidebar-toggle-btn), .desktop-navigation :deep(.sidebar-toggle-icon) { color: var(--ks-nav-text); }
.desktop-navigation :deep(.sidebar-divider) { border-color: var(--ks-nav-border); }
.app-header { position: sticky; top: 0; }
.app-header :deep(.header-navigation) { padding-left: clamp(1rem, 3vw, 2.5rem); padding-right: clamp(1rem, 3vw, 2.5rem); }
.app-header :deep(.breadcrumb-container) { flex: 1; }
.header-brand-area { display: flex; min-width: 0; align-items: center; gap: .8rem; }
.topbar-caption { color: var(--grey-700, #687586); font-size: .7rem; font-weight: 700; letter-spacing: .1em; }
.app-header :deep(.button-icon-group) { gap: .25rem; }
.header-action, .notification-menu, .theme-toggle { display: inline-flex; align-items: center; justify-content: center; }
.notification-menu :deep(.btn-icon), .header-action { width: 44px; height: 44px; }
.navigation-toggle { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; }
.mobile-brand, .mobile-navigation { display: none; }
.profile-menu { display: inline-flex; align-items: center; }
.profile-menu :deep(.avatar-with-label) { max-width: 190px; }
.profile-menu :deep(.avatar-label-name-small) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.page-content { width: 100%; max-width: 1440px; margin: 0 auto; padding: clamp(1rem, 3vw, 2.5rem); }

@media (min-width: 1024px) and (max-width: 1439px) {
  :deep(.main-content-wrapper) { width: calc(100% - 264px); margin-left: 264px; }
  :deep(.main-content-wrapper.sidebar-collapsed) { width: calc(100% - 72px); margin-left: 72px; }
}

@media (max-width: 1023px) {
  :deep(.sidebar) { display: none; }
  :deep(.main-content-wrapper), :deep(.main-content-wrapper.sidebar-collapsed) { width: 100%; margin-left: 0; }
  .app-header :deep(.header-navigation) { height: 64px; gap: .5rem; padding: .5rem .75rem; }
  .mobile-brand { display: inline-flex; }
  .mobile-brand { align-items: center; gap: .55rem; color: var(--color-text-strong, #263445); text-decoration: none; font-size: .9rem; font-weight: 700; }
  .mobile-brand-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; color: var(--text-inverse-strong, #fff); background: var(--background-brand, #153e68); font-size: .8rem; }
  .topbar-caption { display: none; }
  .app-header :deep(.right-side-elements) { gap: .25rem; }
  .app-header :deep(.button-icon-group) { gap: 0; }
  .mobile-navigation { position: sticky; top: 64px; z-index: 19; display: grid; gap: .25rem; padding: .7rem 1rem; border-bottom: 1px solid var(--grey-100, #e4e8ee); background: var(--background-base, #fff); box-shadow: 0 8px 18px rgb(18 38 63 / 8%); }
  .mobile-nav-link { padding: .7rem .8rem; border-radius: 8px; color: var(--grey-1000, #263445); text-decoration: none; font-size: .9rem; }
  .mobile-nav-link:hover, .mobile-nav-link.router-link-exact-active { color: var(--brand-1000, #176b72); background: var(--background-sunken, #f5f7fa); }
}

@media (max-width: 520px) {
  .app-header :deep(.header-navigation) { padding-inline: .5rem; }
  .navigation-toggle { width: 40px; height: 40px; }
  .mobile-brand { font-size: .78rem; }
  .notification-menu :deep(.btn-icon), .header-action { width: 36px; height: 40px; }
  .theme-toggle { width: 36px; height: 40px; }
  .profile-menu :deep(.avatar-label-name-small) { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .page-content { padding: 1rem .75rem; }
}

@media (max-width: 380px) { .mobile-brand span:last-child { display: none; } }
</style>
