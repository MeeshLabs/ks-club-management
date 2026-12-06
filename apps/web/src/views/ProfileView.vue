<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { profileSchema } from "@ks/shared";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/stores/session";
import { Alert, Button, Card, Select, TextField } from "@/ui";

const playingLevels = [
  { label: "Prefer not to say", value: "" },
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];

const session = useSession();
const router = useRouter();
const form = reactive({
  displayName: session.me?.displayName ?? "",
  email: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  playingLevel: "",
  remindersConsent: true,
});
const error = ref("");
const busy = ref(false);

async function submit() {
  error.value = "";
  const parsed = profileSchema.safeParse({
    ...form,
    emergencyContactName: form.emergencyContactName || undefined,
    emergencyContactPhone: form.emergencyContactPhone || undefined,
    playingLevel: form.playingLevel || undefined,
  });
  if (!parsed.success) return (error.value = parsed.error.issues[0]?.message ?? "Check the form");
  busy.value = true;
  try {
    await api("/auth/profile", { method: "PATCH", body: parsed.data });
    await session.load();
    router.push("/");
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not save your profile";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="page" style="max-width: 520px">
    <Card title="Welcome! Tell us about you">
      <form class="stack" @submit.prevent="submit">
        <TextField v-model="form.displayName" label="Name" required />
        <TextField v-model="form.email" label="Email (optional)" type="email" />
        <TextField v-model="form.emergencyContactName" label="Emergency contact name" />
        <TextField v-model="form.emergencyContactPhone" label="Emergency contact number" type="tel" />
        <Select v-model="form.playingLevel" label="Playing level" placeholder="Prefer not to say" :options="playingLevels" />
        <label class="consent"><input v-model="form.remindersConsent" type="checkbox" /> Send me fee reminders on WhatsApp</label>
        <!-- TODO: profile photo -> POST /files/upload-url, PUT the file to the returned URL, send photoKey -->
        <Alert v-if="error" tone="destructive" size="small" :description="error" />
        <Button type="submit" :disabled="busy" :loading="busy">{{ busy ? "Saving..." : "Finish" }}</Button>
      </form>
    </Card>
  </main>
</template>
