<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ApiError } from "@/lib/api";
import { useSession } from "@/stores/session";
import { Button, Card, TextField } from "@/ui";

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
        <TextField v-model="username" label="WhatsApp number" type="tel" autocomplete="username" hint="For example 0771234567" required />
        <TextField v-model="password" label="Password" type="password" autocomplete="current-password" required />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="busy">{{ busy ? "Signing in..." : "Sign in" }}</Button>
      </form>
    </Card>
  </main>
</template>
