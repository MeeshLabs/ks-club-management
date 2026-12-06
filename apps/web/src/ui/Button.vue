<script setup lang="ts">
withDefaults(defineProps<{ variant?: "primary" | "secondary"; type?: "button" | "submit"; disabled?: boolean }>(), {
  variant: "primary",
  type: "button",
  disabled: false,
});
</script>

<template>
  <button :type="type" :disabled="disabled" :class="['btn', variant]"><slot /></button>
</template>

<style scoped>
.btn { font: inherit; cursor: pointer; padding: 0.5rem 1rem; border-radius: var(--ks-radius); border: 1px solid transparent; }
.primary { background: var(--ks-navy); color: #fff; }
.secondary { background: transparent; color: var(--ks-navy); border-color: var(--ks-border); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
