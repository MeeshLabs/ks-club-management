<script setup lang="ts">
defineProps<{ status: "paid" | "pending" | "partial" }>();
const label = { paid: "Paid", pending: "Pending", partial: "Partial" } as const;
</script>

<template>
  <!-- colour AND a word, never colour alone -->
  <span :class="['badge', status]">{{ label[status] }}</span>
</template>

<style scoped>
.badge { display: inline-block; padding: 2px 0.5rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; }
.paid { color: var(--ks-paid); background: var(--ks-paid-bg); }
.pending { color: var(--ks-pending); background: var(--ks-pending-bg); }
.partial { color: var(--ks-partial); background: var(--ks-partial-bg); }
</style>
