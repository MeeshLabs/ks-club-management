<script setup lang="ts">
import { Badge as FoundationBadge } from "@meeshlabs/foundation";

defineProps<{ status: "paid" | "pending" | "partial" }>();

const CONFIG = {
  paid: { text: "Paid", variant: "success" },
  pending: { text: "Pending", variant: "error" },
  partial: { text: "Partial", variant: "warning" },
} as const;
</script>

<template>
  <!-- colour AND a word, never colour alone -->
  <FoundationBadge :text="CONFIG[status].text" :variant="CONFIG[status].variant" />
</template>
