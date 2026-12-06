<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "@/lib/api";
import { useSession } from "@/stores/session";
import { Card, StatusBadge } from "@/ui";

const session = useSession();
const mine = ref<{ outstanding: string } | null>(null);
const club = ref<{ year: number } | null>(null);

onMounted(async () => {
  if (session.isStaff) club.value = await api("/dashboard/club");
  else mine.value = await api("/dashboard/me");
});
</script>

<template>
  <div class="stack">
    <h1>Hi {{ session.me?.displayName }}</h1>

    <Card v-if="mine" title="Your fees">
      Pending: Rs. {{ mine.outstanding }}
      <StatusBadge :status="Number(mine.outstanding) > 0 ? 'pending' : 'paid'" />
    </Card>

    <template v-if="club">
      <!-- TODO (phase 3): cards (closing balance, collected, expenses, fees still to come in, members paid),
           charts (money in vs out, balance trend, expense mix) and the "Who owes" table.
           Mirror the Dashboard tab of the Excel workbook. Suggested chart library: vue-chartjs (Chart.js). -->
      <Card :title="`Club dashboard ${club.year}`">Cards, charts and the who-owes list arrive in phase 3.</Card>
    </template>
  </div>
</template>
