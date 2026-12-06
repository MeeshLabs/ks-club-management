import { createPinia } from "pinia";
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import { initializeTheme } from "./modules/core/composables/useTheme";
import "@meeshlabs/foundation/styles.css";
import "./styles.css";

initializeTheme();
createApp(App).use(createPinia()).use(router).mount("#app");
