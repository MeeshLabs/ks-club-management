<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { profileSchema } from "@ks/shared";
import { ApiError } from "../services/apiClient";
import { authService } from "../services/authService";
import { useSession } from "../store/session";
import { Alert, Button, Card, Checkbox, Select, TextInput } from "@meeshlabs/foundation";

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
    await authService.updateProfile(parsed.data);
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
        <TextInput v-model="form.displayName" label="Name" required />
        <TextInput v-model="form.email" label="Email (optional)" type="email" />
        <TextInput v-model="form.emergencyContactName" label="Emergency contact name" />
        <TextInput v-model="form.emergencyContactPhone" label="Emergency contact number" type="text" />
        <Select v-model="form.playingLevel" label="Playing level" placeholder="Prefer not to say" :options="playingLevels" />
        <Checkbox v-model="form.remindersConsent" label="Send me fee reminders on WhatsApp" />
        <!-- TODO: profile photo -> POST /files/upload-url, PUT the file to the returned URL, send photoKey -->
        <Alert v-if="error" tone="destructive" size="small" :description="error" />
        <Button html-type="submit" :is-disabled="busy" :loading="busy">{{ busy ? "Saving..." : "Finish" }}</Button>
      </form>
    </Card>
  </main>
</template>
