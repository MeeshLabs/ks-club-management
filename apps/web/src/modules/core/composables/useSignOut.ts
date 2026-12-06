import { ref } from "vue";
import { useRouter } from "vue-router";
import { useSession } from "../store/session";

export function useSignOut() {
  const router = useRouter();
  const session = useSession();
  const signingOut = ref(false);

  async function signOut() {
    if (signingOut.value) return;
    signingOut.value = true;
    try {
      await session.logout();
    } catch (error) {
      // The server may be unavailable; local auth has still been cleared.
      console.error("Sign out request failed", error);
    } finally {
      await router.replace("/login");
      signingOut.value = false;
    }
  }

  return { signingOut, signOut };
}
