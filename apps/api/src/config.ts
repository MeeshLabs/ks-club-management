import { existsSync } from "node:fs";
import { z } from "zod";

// Load .env in development (Node 22 built-in; no dotenv package needed).
if (existsSync(".env")) process.loadEnvFile(".env");

const bool = (def: boolean) =>
  z
    .enum(["true", "false"])
    .default(def ? "true" : "false")
    .transform((v) => v === "true");

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default("0.0.0.0"),
  WEB_ORIGIN: z.string().url(),
  DATABASE_URL: z.string().min(1),
  COOKIE_DOMAIN: z.string().optional().transform((v) => v || undefined),
  COOKIE_SECURE: bool(false),
  SESSION_DAYS: z.coerce.number().int().positive().default(7),
  INITIAL_PASSWORD_MODE: z.enum(["name", "random"]).default("name"),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET: z.string().optional(),
  JOBS_SHARED_SECRET: z.string().min(8).optional(),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new Error("Invalid environment: " + JSON.stringify(parsed.error.flatten().fieldErrors));
  }
  return parsed.data;
}
