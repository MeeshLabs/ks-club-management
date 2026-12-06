# Using your Vue design system (meesh-design-system)

The app imports every UI component from one file: `apps/web/src/ui/index.ts`. Today it exports four small
stand-ins (Button, Card, TextField, StatusBadge). Wiring in your library means changing that file, nothing else.

## 1. Get the library into the app

| Option | Use it for | How |
|---|---|---|
| **A. Local link** | Development on your laptop | In `apps/web`: `pnpm add @meesh/design-system@link:../../../meesh-design-system` (adjust the path), or uncomment the alias in `apps/web/vite.config.ts` |
| **B. Git submodule** | Simple CI, no publishing | `git submodule add <repo-url> packages/design-system`. It sits under `packages/*`, so pnpm treats it as a workspace package: `"@meesh/design-system": "workspace:*"`. Give the deploy workflow `submodules: true` on checkout |
| **C. Private registry** | When other projects use it too | Publish to GitHub Packages and install normally |

Start with A, move to B or C before the first deploy (CI cannot see a folder on your laptop).
Replace `@meesh/design-system` above with your library's real package name.

## 2. Register it
In `apps/web/src/main.ts`, install it the way the library expects (plugin or global components), and import its
stylesheet or tokens. Then delete the `--ks-*` colours you no longer need from `styles.css`.

## 3. Swap the stand-ins
```ts
// apps/web/src/ui/index.ts
export { MButton as Button, MCard as Card, MInput as TextField } from "@meesh/design-system";
export { default as StatusBadge } from "./StatusBadge.vue"; // keep until the library has an equivalent
```
If a component's props differ (for example `modelValue` vs `v-model`), adapt it in a tiny wrapper inside `src/ui/`
so the views stay untouched.

## 4. Types
The library is plain JavaScript. If `vue-tsc` complains about missing types, add a shim to `apps/web/src/env.d.ts`:
```ts
declare module "@meesh/design-system";
```
(or add `.d.ts` files to the library over time).

## Not available yet
Charts for the dashboard (phase 3). `vue-chartjs` (Chart.js) is a simple choice; style it with the library's colours.
