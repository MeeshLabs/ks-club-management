import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { ZodError } from "zod";
import type { Config } from "./config";
import type { Db } from "./db/client";
import { authPlugin } from "./auth/plugin";
import { authRoutes } from "./auth/routes";
import { HttpError } from "./lib/http";
import { chargesRoutes } from "./modules/charges/routes";
import { dashboardRoutes } from "./modules/dashboard/routes";
import { expensesRoutes } from "./modules/expenses/routes";
import { filesRoutes } from "./modules/files/routes";
import { healthRoutes } from "./modules/health/routes";
import { incomeRoutes } from "./modules/income/routes";
import { jobsRoutes } from "./modules/jobs/routes";
import { membersRoutes } from "./modules/members/routes";
import { monthsRoutes } from "./modules/months/routes";
import { paymentsRoutes } from "./modules/payments/routes";
import { remindersRoutes } from "./modules/reminders/routes";

/** Builds the server without starting it, so tests can call app.inject(...). */
export async function buildApp(opts: { config: Config; db: Db; logger?: boolean }) {
  const app = Fastify({ logger: opts.logger ?? true, trustProxy: true }); // behind Nginx + Cloudflare
  app.decorate("config", opts.config);
  app.decorate("db", opts.db);

  await app.register(helmet);
  await app.register(cors, {
    origin: opts.config.WEB_ORIGIN, // the web app only
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["content-type", "x-requested-with"],
  });
  await app.register(cookie);
  await app.register(rateLimit, { global: true, max: 120, timeWindow: "1 minute" });

  // CSRF: cookies are SameSite=Lax, and every state-changing request must also carry this header.
  // A browser only lets our own web origin send it (CORS preflight), so other sites cannot.
  app.addHook("onRequest", async (req, reply) => {
    const safe = req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS";
    if (!safe && !req.url.startsWith("/jobs/") && req.headers["x-requested-with"] !== "ks-web") {
      return reply.code(403).send({ message: "Missing x-requested-with header" });
    }
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ message: "Validation failed", errors: err.flatten() });
    }
    if (err instanceof HttpError) {
      return reply.code(err.statusCode).send({ message: err.message, code: err.code });
    }
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) req.log.error(err);
    return reply.code(status).send({ message: status >= 500 ? "Something went wrong" : (err as Error).message });
  });

  await app.register(authPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(membersRoutes);
  await app.register(chargesRoutes);
  await app.register(paymentsRoutes);
  await app.register(expensesRoutes);
  await app.register(incomeRoutes);
  await app.register(dashboardRoutes);
  await app.register(remindersRoutes);
  await app.register(monthsRoutes);
  await app.register(filesRoutes);
  await app.register(jobsRoutes);
  return app;
}
