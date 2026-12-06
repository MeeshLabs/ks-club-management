<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { profileSchema } from "@ks/shared";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/stores/session";
import { Button, Card, TextField } from "@/ui";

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
        <label>
          Playing level
          <select v-model="form.playingLevel">
            <option value="">Prefer not to say</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label><input v-model="form.remindersConsent" type="checkbox" /> Send me fee reminders on WhatsApp</label>
        <!-- TODO: profile photo -> POST /files/upload-url, PUT the file to the returned URL, send photoKey -->
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="busy">{{ busy ? "Saving..." : "Finish" }}</Button>
      </form>
    </Card>
  </main>
</template>
