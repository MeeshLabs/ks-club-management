<script setup lang="ts">
defineProps<{ label: string; type?: string; hint?: string; autocomplete?: string; required?: boolean }>();
const model = defineModel<string>({ default: "" });
</script>

<template>
  <label class="field">
    <span class="label">{{ label }}</span>
    <input v-model="model" :type="type ?? 'text'" :autocomplete="autocomplete" :required="required" />
    <span v-if="hint" class="hint">{{ hint }}</span>
  </label>
</template>

<style scoped>
.field { display: grid; gap: 0.25rem; }
.label { font-size: 0.8rem; font-weight: 600; }
input { font: inherit; padding: 0.5rem 0.75rem; border: 1px solid var(--ks-border); border-radius: var(--ks-radius); }
.hint { font-size: 0.8rem; color: var(--ks-text-2); }
</style>
