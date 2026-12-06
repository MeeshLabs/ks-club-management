<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { changePasswordSchema } from "@ks/shared";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/stores/session";
import { Button, Card, TextField } from "@/ui";

const session = useSession();
const router = useRouter();
const currentPassword = ref("");
const newPassword = ref("");
const error = ref("");
const busy = ref(false);

async function submit() {
  error.value = "";
  const parsed = changePasswordSchema.safeParse({ currentPassword: currentPassword.value, newPassword: newPassword.value });
  if (!parsed.success) return (error.value = parsed.error.issues[0]?.message ?? "Check the form");
  busy.value = true;
  try {
    await api("/auth/change-password", { method: "POST", body: parsed.data });
    await session.load();
    router.push("/onboarding/profile");
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not change the password";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="page" style="max-width: 460px">
    <Card title="Choose a new password">
      <form class="stack" @submit.prevent="submit">
        <p>Your account starts with a default password. Set your own to continue.</p>
        <TextField v-model="currentPassword" label="Current (default) password" type="password" autocomplete="current-password" required />
        <TextField v-model="newPassword" label="New password" type="password" autocomplete="new-password" hint="At least 10 characters, with a letter and a number" required />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="busy">{{ busy ? "Saving..." : "Save password" }}</Button>
      </form>
    </Card>
  </main>
</template>
