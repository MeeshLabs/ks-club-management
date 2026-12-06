<script setup lang="ts">
import { reactive, ref } from "vue";
import { changePasswordSchema } from "@ks/shared";
import { Alert, Button, Card, TextInput } from "@meeshlabs/foundation";
import { ApiError } from "../../services/apiClient";
import { authService } from "../../services/authService";
import { useSession } from "../../store/session";

const session = useSession();
const form = reactive({ currentPassword: "", newPassword: "" });
const error = ref("");
const saved = ref(false);
const busy = ref(false);

async function submit() {
  error.value = "";
  saved.value = false;
  const parsed = changePasswordSchema.safeParse(form);
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? "Check your password details.";
    return;
  }

  busy.value = true;
  try {
    await authService.changePassword(parsed.data);
    await session.load();
    form.currentPassword = "";
    form.newPassword = "";
    saved.value = true;
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not change your password.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <Card title="Change password" description="Choose a new password for your account">
    <form class="settings-form" @submit.prevent="submit">
      <TextInput v-model="form.currentPassword" label="Current password" type="password" required />
      <TextInput v-model="form.newPassword" label="New password" type="password" hint="At least 10 characters, including a letter and a number." required />
      <Alert v-if="error" tone="destructive" size="small" :description="error" />
      <Alert v-if="saved" tone="success" size="small" description="Your password has been changed." />
      <div class="form-actions"><Button html-type="submit" :is-disabled="busy" :loading="busy">Update password</Button></div>
    </form>
  </Card>
</template>

<style scoped>
.settings-form { display: grid; gap: 1rem; }
.form-actions { display: flex; justify-content: flex-end; padding-top: .25rem; }
@media (max-width: 560px) { .form-actions :deep(button) { width: 100%; } }
</style>
