# Why this stack

You know Vue and Node with TypeScript, so the club app uses them. The goal is the smallest number of new ideas.

| Piece | First plan | Now | Why |
|---|---|---|---|
| Web app | Next.js (React) | **Vue 3 + Vite** | Your skills, and your Vue component library is used as it is (no port) |
| Hosting the web app | Next.js on Cloudflare via an adapter | **Static files on Cloudflare Pages** | The app is behind a login, so it needs no server rendering. Static hosting has nothing to configure |
| API | NestJS | **Fastify** (plain TypeScript) | Looks like Express. No decorators or dependency injection to learn. One folder per feature |
| Sign-in | Clerk | **Own username + password sessions** | One user table instead of two systems kept in sync, no token-claim setup, no vendor limits. About 150 lines, all in `apps/api/src/auth` |
| Database access | Drizzle | **Drizzle** (same) | SQL-like, fully typed, and the schema is already written |
| Validation | zod | **zod** (same) | Shared between web and API through `packages/shared` |
| Monorepo tool | pnpm + Turborepo | **pnpm workspaces only** | One less tool. `packages/shared` is consumed as TypeScript source, so there is no build step to chain |
| Shared UI/token packages | `ui`, `tokens` (React) | **none** | Your Vue design system replaces both |
| Deploy of the API | Docker image on ARM via GHCR | **git checkout + systemd** | Familiar and debuggable. No registry, no cross-compiling, no containers to patch |
| Scheduled jobs | In-process scheduler | **GitHub Actions cron calls one endpoint** | Nothing to keep running, and a job can never run from two places |

Unchanged: PostgreSQL on Neon (or Docker locally), Cloudflare R2 for files, Resend for email, Nginx on the Oracle VM,
Cloudflare DNS, GitHub Actions.

## If you would rather keep Clerk
Clerk has a Vue SDK. Switching back means replacing `apps/api/src/auth` (token check instead of sessions) and
adding the session-claims setup described in the plan. Everything else stays the same.
