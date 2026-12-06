<script setup lang="ts">
import { Card as FoundationCard } from "@meeshlabs/foundation";

withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    elevation?: "base" | "sunken" | "raised" | "overlay" | "alternate" | "brand" | "inverse";
  }>(),
  {
    elevation: "raised",
  },
);
</script>

<template>
  <FoundationCard
    :title="title"
    :description="description"
    :show-title="Boolean(title || description)"
    :elevation="elevation"
  >
    <slot />
  </FoundationCard>
</template>
