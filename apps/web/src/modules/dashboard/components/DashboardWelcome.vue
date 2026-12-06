<script setup lang="ts">
defineProps<{ displayName: string }>();
</script>

<template>
  <div class="welcome">
    <div>
      <div class="eyebrow">OVERVIEW</div>
      <h1>Welcome back, {{ displayName }}</h1>
      <p>Here’s what’s happening with your club today.</p>
    </div>
    <div class="welcome-mark" aria-hidden="true">🏸</div>
  </div>
</template>

<style scoped>
.welcome { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.5rem 1.75rem; border: 1px solid var(--grey-100, #e4e8ee); border-radius: 16px; background: linear-gradient(115deg, var(--background-base, #fff) 60%, var(--background-alternate, #e8f4f2)); }
.eyebrow { margin-bottom: .4rem; color: var(--brand-1000, #176b72); font-size: .68rem; font-weight: 800; letter-spacing: .12em; }
h1 { margin: 0; color: var(--color-text-strong, #243447); font-size: clamp(1.4rem, 3vw, 1.9rem); }
p { margin: .45rem 0 0; color: var(--grey-700, #687586); font-size: .9rem; }
.welcome-mark { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 18px; background: var(--ks-brand-soft); font-size: 2rem; }
@media (max-width: 640px) { .welcome { padding: 1.1rem; }.welcome-mark { width: 48px; height: 48px; font-size: 1.5rem; } }
</style>
