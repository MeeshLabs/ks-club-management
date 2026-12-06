import { eq } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { periodSchema } from "@ks/shared";
import { charges } from "../../db/schema";
import { generateForPeriod } from "./service";

export const chargesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/charges", { preHandler: app.guard("dashboard.club.read") }, async (req) => {
    const { period } = z.object({ period: periodSchema.optional() }).parse(req.query);
    const q = app.db.select().from(charges);
    return period ? q.where(eq(charges.period, period)) : q;
  });

  app.post("/charges/generate", { preHandler: app.guard("charges.manage") }, async (req) => {
    const { period } = z.object({ period: periodSchema }).parse(req.body);
    return generateForPeriod(app.db, period, req.user!.id);
  });

  // TODO: PATCH /charges/:id  (override one member-month, e.g. attendance-based fee)
  // TODO: POST /charges/arrears (opening arrears such as Ashen's Rs. 8,000)
};
