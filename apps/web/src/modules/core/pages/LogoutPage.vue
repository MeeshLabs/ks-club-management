<script setup lang="ts">
import { onMounted } from "vue";
import { useSignOut } from "../composables/useSignOut";

const { signOut } = useSignOut();
onMounted(signOut);
</script>

<template>
  <main class="logout-message" role="status">Signing out…</main>
</template>

<style scoped>
.logout-message { min-height: 100vh; display: grid; place-items: center; color: var(--foundation-color-text-subtle, #687586); }
</style>
