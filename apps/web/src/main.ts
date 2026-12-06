import { createPinia } from "pinia";
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import "@meeshlabs/foundation/styles.css";
import "./styles.css";

createApp(App).use(createPinia()).use(router).mount("#app");
