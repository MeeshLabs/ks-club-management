<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ApiError } from "../services/apiClient";
import { useSession } from "../store/session";
import { Alert, Button, Card, TextInput } from "@meeshlabs/foundation";

const session = useSession();
const router = useRouter();
const username = ref("");
const password = ref("");
const error = ref("");
const busy = ref(false);

async function submit() {
  error.value = "";
  busy.value = true;
  try {
    await session.login(username.value, password.value);
    router.push("/"); // the router guard sends first-time users to the onboarding steps
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not sign in";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="page" style="max-width: 420px">
    <Card title="KS Badminton Club">
      <form class="stack" @submit.prevent="submit">
        <TextInput v-model="username" label="WhatsApp number" type="text" hint="For example 0771234567" required />
        <TextInput v-model="password" label="Password" type="password" required />
        <Alert v-if="error" tone="destructive" size="small" :description="error" />
        <Button html-type="submit" :is-disabled="busy" :loading="busy">{{ busy ? "Signing in..." : "Sign in" }}</Button>
      </form>
    </Card>
  </main>
</template>
