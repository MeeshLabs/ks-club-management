<script setup lang="ts">
import { ref } from "vue";
import { Tabs } from "@meeshlabs/foundation";
import ProfileSettingsPanel from "../components/settings/ProfileSettingsPanel.vue";
import ChangePasswordPanel from "../components/settings/ChangePasswordPanel.vue";

const selectedTab = ref(0);
const settingsTabs = [
  { label: "Profile", component: ProfileSettingsPanel },
  { label: "Change password", component: ChangePasswordPanel },
];
</script>

<template>
  <section class="account-settings">
    <header class="page-intro">
      <p class="eyebrow">YOUR ACCOUNT</p>
      <h1>Account settings</h1>
      <p>Manage your personal details and sign-in security.</p>
    </header>

    <Tabs
      v-model:selected-tab="selectedTab"
      :tabs="settingsTabs"
      direction="horizontal"
      tone="brand"
      size="medium"
    />
  </section>
</template>

<style scoped>
.account-settings { max-width: 760px; margin: 0 auto; display: grid; gap: 1.25rem; }
.page-intro { display: grid; gap: .45rem; }
.eyebrow { color: var(--brand-1000); font-size: .72rem; font-weight: 700; letter-spacing: .1em; }
h1 { margin: 0; color: var(--grey-1000); font-size: clamp(1.6rem, 4vw, 2rem); }
.page-intro > p:last-child { color: var(--grey-700); }
@media (max-width: 560px) { .account-settings { gap: 1rem; } }
</style>
