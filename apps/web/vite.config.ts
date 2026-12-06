import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Your Vue design system, straight from source while you develop (see docs/DESIGN-SYSTEM.md):
      // "@meesh/design-system": fileURLToPath(new URL("../../../meesh-design-system/src", import.meta.url)),
    },
  },
  server: { port: 5173 },
  test: { environment: "jsdom" },
});
