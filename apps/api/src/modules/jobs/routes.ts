import { timingSafeEqual } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";
import { HttpError } from "../../lib/http";
import { currentPeriod, generateForPeriod } from "../charges/service";

/**
 * Called by the GitHub Actions cron (.github/workflows/monthly-charges.yml) on the 1st of each month.
 * Authenticated by a shared secret, not a user session. Safe to run twice (idempotent).
 * An admin can also press "Generate charges" in the app, which calls POST /charges/generate.
 */
export const jobsRoutes: FastifyPluginAsync = async (app) => {
  app.post("/jobs/generate-charges", async (req) => {
    const expected = app.config.JOBS_SHARED_SECRET;
    const given = String(req.headers["x-jobs-secret"] ?? "");
    const ok = !!expected && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
    if (!ok) throw new HttpError(401, "Unauthorized");
    return generateForPeriod(app.db, currentPeriod(), null);
  });
};
