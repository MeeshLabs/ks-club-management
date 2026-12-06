<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { accountSettingsSchema } from "@ks/shared";
import { Alert, Button, Card, TextInput } from "@meeshlabs/foundation";
import { ApiError } from "../../services/apiClient";
import { authService } from "../../services/authService";
import { useSession } from "../../store/session";

const session = useSession();
const form = reactive({
  displayName: session.me?.displayName ?? "",
  email: session.me?.email ?? "",
  whatsapp: session.me?.whatsapp ? `+${session.me.whatsapp}` : "",
});
const currentPassword = ref("");
const error = ref("");
const saved = ref(false);
const busy = ref(false);
const phoneChanged = computed(() => form.whatsapp.replace(/\D/g, "") !== session.me?.whatsapp);

async function submit() {
  error.value = "";
  saved.value = false;
  if (phoneChanged.value && !currentPassword.value) {
    error.value = "Enter your current password to change your WhatsApp number.";
    return;
  }

  const parsed = accountSettingsSchema.safeParse({
    ...form,
    currentPassword: phoneChanged.value ? currentPassword.value : undefined,
  });
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? "Check your account details.";
    return;
  }

  busy.value = true;
  try {
    await authService.updateAccountSettings(parsed.data);
    await session.load();
    form.displayName = session.me?.displayName ?? form.displayName;
    form.email = session.me?.email ?? "";
    form.whatsapp = session.me?.whatsapp ? `+${session.me.whatsapp}` : form.whatsapp;
    currentPassword.value = "";
    saved.value = true;
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not save your account settings.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <Card title="Personal details" description="Your display name and contact information">
    <form class="settings-form" @submit.prevent="submit">
      <TextInput v-model="form.displayName" label="Display name" required />
      <TextInput v-model="form.email" label="Email address" type="email" optional />
      <TextInput v-model="form.whatsapp" label="WhatsApp number" type="text" hint="Sri Lankan mobile number, for example +94771234567" required />
      <TextInput v-if="phoneChanged" v-model="currentPassword" label="Current password" type="password" hint="Required to change the number used to sign in." required />
      <Alert v-if="error" tone="destructive" size="small" :description="error" />
      <Alert v-if="saved" tone="success" size="small" description="Your account details have been saved." />
      <div class="form-actions"><Button html-type="submit" :is-disabled="busy" :loading="busy">Save changes</Button></div>
    </form>
  </Card>
</template>

<style scoped>
.settings-form { display: grid; gap: 1rem; }
.form-actions { display: flex; justify-content: flex-end; padding-top: .25rem; }
@media (max-width: 560px) { .form-actions :deep(button) { width: 100%; } }
</style>
