import { sql } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  // Used by Nginx / the deploy script. No sign-in needed.
  app.get("/health", async () => {
    await app.db.execute(sql`select 1`);
    return { status: "ok", time: new Date().toISOString() };
  });
};
