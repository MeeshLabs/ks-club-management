import { defineConfig } from "tsup";

// Only our own shared package is bundled in (it is TypeScript source).
// Every other dependency is loaded from node_modules on the server as usual.
export default defineConfig({
  entry: { server: "src/server.ts", migrate: "src/db/migrate.ts" },
  format: ["esm"],
  target: "node22",
  platform: "node",
  clean: true,
  sourcemap: true,
  noExternal: ["@ks/shared"],
});
