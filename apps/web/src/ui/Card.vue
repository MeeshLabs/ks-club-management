<script setup lang="ts">
defineProps<{ title?: string }>();
</script>

<template>
  <section class="card">
    <h2 v-if="title">{{ title }}</h2>
    <slot />
  </section>
</template>

<style scoped>
.card { background: var(--ks-card); border: 1px solid var(--ks-border); border-radius: 12px; padding: 1rem; }
h2 { margin: 0 0 0.75rem; font-size: 1.1rem; }
</style>
