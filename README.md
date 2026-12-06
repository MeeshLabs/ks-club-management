# KS Badminton Club

Member fees, expenses and dashboards for the club. **Vue 3 + TypeScript** web app, **Node + Fastify** API,
**PostgreSQL**. Everything is stack you already know; the only new pieces are Fastify (very close to Express)
and Drizzle (SQL written in TypeScript).

```
apps/
  web/        Vue 3 + Vite + Pinia + Vue Router      -> static files on Cloudflare Pages
  api/        Fastify + Drizzle + zod                -> systemd service on the Oracle VM behind Nginx
packages/
  shared/     TypeScript used by BOTH apps: permission matrix, money + phone helpers, zod schemas,
              payment allocation. No build step.
infra/        nginx config, systemd unit, deploy / backup / Cloudflare-IP scripts
docs/         STACK.md (why this stack), DESIGN-SYSTEM.md (using your Vue component library)
.github/workflows   ci, deploy-api, deploy-web, monthly-charges
```

## Quick start

Requirements: Node 22+, pnpm 9+ (`corepack enable`), Docker (for the local database).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
pnpm db:up                                   # local Postgres in Docker (or point DATABASE_URL at a Neon branch)
pnpm db:generate                             # first migration, from apps/api/src/db/schema.ts
pnpm db:migrate && pnpm db:seed              # tables, then roles / permissions / categories / fee tiers
pnpm create-admin -- --name "Your Name" --whatsapp 0771234567   # prints a one-time password
pnpm dev                                     # web http://localhost:5173, api http://localhost:4000
```

Sign in with your WhatsApp number and the one-time password; you will be asked to set your own password and
fill in your profile. Members are then created from the app with `POST /members/import` (the Members screen
is the next thing to build).

Dependency versions are ranges from mid-2026 knowledge and there is no lockfile, so the first `pnpm install`
picks the newest matching versions. Commit `pnpm-lock.yaml` afterwards (CI and deploy use `--frozen-lockfile`).

## How sign-in works (no third-party service)

- Username = WhatsApp number (digits, e.g. `94771234567`). Passwords are hashed with scrypt (Node's built-in
  `crypto`, so nothing native to install on the ARM server).
- Login creates a row in `sessions` and sets an `httpOnly` cookie. Only a SHA-256 of the token is stored.
- Five wrong passwords lock the account for 15 minutes. Login and change-password are also rate limited
  (Fastify + Nginx).
- New and reset accounts have `must_change_password = true` and a 7-day invite expiry. Until the password is
  changed and the profile completed, **every API route except `/me`, `/auth/*` and `/files/upload-url`
  returns 403 `ONBOARDING_REQUIRED`**. The Vue router (`apps/web/src/lib/guard.ts`) mirrors that for a smooth UX.
- State-changing requests need the `x-requested-with: ks-web` header and CORS allows only your web origin (CSRF).
- Initial passwords: `INITIAL_PASSWORD_MODE=name` gives `<firstname>_@123`; `random` gives one-time
  passwords (safer; recommended). An admin can reset any member with `POST /members/:id/reset-password`.

## Permissions

`packages/shared/src/permissions.ts` holds the matrix from the plan (super admin, admin, moderator, editor,
member). Protect a route with one line: `{ preHandler: app.guard("payments.write") }`. Hide a menu item in
Vue with `session.can("payments.write")`. A member's own data is always filtered by the signed-in user's
`memberId` on the server, never by an id from the browser.

## What is working and what is stubbed

Working: env validation, sessions, login / logout / change password / profile, onboarding gate (API + router),
`guard()` permissions, member import and password reset, monthly charge generation (cron endpoint + admin
endpoint), R2 signed upload URLs, health check, the shared helpers, tests for the pure logic.

Stubbed (returns 501 or `TODO` in the file): record / void payments, expenses, club income, dashboard
queries, reminders list, month close, profile photo upload UI, and all the real screens (placeholders
today). These are phases 2 to 4 of the plan. `apps/api/sql/views.sql` has draft SQL views for the dashboard.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | API (tsx watch) and web (Vite) together |
| `pnpm typecheck` / `pnpm test` / `pnpm build` | Across both apps and the shared package |
| `pnpm db:up` / `db:generate` / `db:migrate` / `db:seed` | Local database and Drizzle migrations |
| `pnpm create-admin -- --name ... --whatsapp ...` | First super admin |

## Deployment (Oracle VM + Cloudflare)

One-time VM setup (Ubuntu): install Node 22, `corepack enable`, git, nginx, and the Postgres client (for backups).

```bash
sudo useradd -m ks && sudo mkdir -p /opt/ks-club && sudo chown ks /opt/ks-club
sudo -u ks git clone git@github.com:YOU/ks-club.git /opt/ks-club      # needs a read-only deploy key
sudo cp /opt/ks-club/infra/systemd/ks-api.service /etc/systemd/system/
# /opt/ks-club/.env.api  = apps/api/.env.example with real values (COOKIE_SECURE=true, COOKIE_DOMAIN=.yourdomain.com)
echo 'ks ALL=(root) NOPASSWD: /bin/systemctl restart ks-api' | sudo tee /etc/sudoers.d/ks-api
# first build by hand:  cd /opt/ks-club && pnpm install --frozen-lockfile && pnpm --filter @ks/api build
#                       (cd apps/api && set -a && . ../../.env.api && set +a && node dist/migrate.js && pnpm db:seed)
sudo systemctl enable --now ks-api
```

Then copy `infra/nginx/*.conf` into `/etc/nginx/`, put your domain in `api.conf`, add a Cloudflare Origin
Certificate, run `infra/scripts/update-cloudflare-ips.sh`, and open ports 80/443 in the Oracle security list
**and** the VM's own firewall (Oracle's Ubuntu images block them by default).

After that, every push to `main` deploys by itself: the API through `deploy-api.yml` (SSH, `git checkout`,
build, migrate, restart, health check, automatic rollback) and the web app through `deploy-web.yml` (static
files to Cloudflare Pages).

GitHub secrets: `ORACLE_SSH_KEY`, `ORACLE_HOST`, `ORACLE_USER`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`,
`JOBS_SHARED_SECRET`. Variables: `VITE_API_URL`, `API_URL`.

Cookie note: serve the web app at `app.yourdomain.com` and the API at `api.yourdomain.com` so the session
cookie (`COOKIE_DOMAIN=.yourdomain.com`) is shared between them.
