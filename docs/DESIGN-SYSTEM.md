# Using the Vue design system (`@meeshlabs/foundation`)

The web app imports components directly from `@meeshlabs/foundation` (published from `MeeshLabs/meesh-design-system`). Views use Foundation's component props and CSS tokens directly; there is no app-level wrapper layer.

## 1. Distribution & Registry (Production / CI)

- **Package:** `@meeshlabs/foundation` on GitHub Packages (`https://npm.pkg.github.com`), published from `meesh-design-system/dist/` by `.github/workflows/publish-package.yml`.
- **Registry config:** The root `.npmrc` routes `@meeshlabs:registry=https://npm.pkg.github.com`.
- **CI / Cloudflare Pages deploy:** [ci.yml](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/.github/workflows/ci.yml) and [deploy-web.yml](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/.github/workflows/deploy-web.yml) authenticate to GitHub Packages using `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.
- **API deploy:** [deploy-api.yml](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/.github/workflows/deploy-api.yml) and [deploy.sh](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/infra/scripts/deploy.sh) install with `--filter @ks/api...`, so the API server does not require GitHub Packages credentials.

## 2. Local Development Setup

### Installing from GitHub Packages

Add a personal classic GitHub PAT with `read:packages` to your user `~/.npmrc` (never commit tokens to the repo):

```ini
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_PAT
```

Then run `pnpm install`.

### Iterating against a local `meesh-design-system` checkout

When developing components locally before publishing a new version:

1. Build the library bundle in `meesh-design-system`:
   ```bash
   cd ../meesh-design-system && npm run build
   ```
2. Run `ksbc` with `USE_LOCAL_DS=true` so [vite.config.ts](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/apps/web/vite.config.ts) resolves `@meeshlabs/foundation` and `@meeshlabs/foundation/styles.css` from `../meesh-design-system/dist`:
   ```bash
   USE_LOCAL_DS=true pnpm --filter @ks/web dev
   ```
   _(If `@meeshlabs/foundation` has not been published yet, symlink `apps/web/node_modules/@meeshlabs/foundation` to `../../../../meesh-design-system/dist` so `vue-tsc` can also read `index.d.ts`.)_

## 3. Styling & Components

- [apps/web/src/main.ts](file:///Users/supunbatagoda/dev/meesh-labs/ksbc/apps/web/src/main.ts) imports `@meeshlabs/foundation/styles.css` before `./styles.css`.
- Views import components such as `Button`, `Card`, `TextInput`, `Badge`, `Checkbox`, `Alert`, and `Select` directly from `@meeshlabs/foundation`.

## Not available yet

Charts for the dashboard (phase 3). `vue-chartjs` (Chart.js) is a simple choice; style it with Foundation's CSS variables.
