import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type UserConfig } from "vitest/config";

const localFoundationDist = fileURLToPath(new URL("../../../meesh-design-system/dist", import.meta.url));
const useLocalDesignSystem = process.env.USE_LOCAL_DS === "true";

export default defineConfig({
  plugins: [vue() as unknown as NonNullable<UserConfig["plugins"]>[number]],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      ...(useLocalDesignSystem
        ? {
            "@meeshlabs/foundation/styles.css": `${localFoundationDist}/foundation.css`,
            "@meeshlabs/foundation": `${localFoundationDist}/foundation.es.js`,
          }
        : {}),
    },
  },
  server: { port: 5173 },
  test: { environment: "jsdom" },
});
