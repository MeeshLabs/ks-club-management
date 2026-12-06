import type { FastifyPluginAsync } from "fastify";
import { and, between, isNull } from "drizzle-orm";
import { z } from "zod";
import { createPaymentSchema, periodSchema, voidSchema } from "@ks/shared";
import { payments } from "../../db/schema";
import { notImplemented } from "../../lib/http";

export const paymentsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/payments", { preHandler: app.guard("dashboard.club.read") }, async (req) => {
    const { period } = z.object({ period: periodSchema.optional() }).parse(req.query);
    const notVoided = isNull(payments.voidedAt);
    const where = period ? and(notVoided, between(payments.receivedOn, `${period}-01`, `${period}-31`)) : notVoided;
    return app.db.select().from(payments).where(where);
  });

  app.post("/payments", { preHandler: app.guard("payments.write") }, async (req) => {
    createPaymentSchema.parse(req.body);
    // TODO (phase 2), inside ONE transaction:
    //  1. return the existing row if idempotency_key already exists
    //  2. load the member's open charges (charge amount - allocations of non-voided payments)
    //  3. allocations = body.allocations ?? allocateOldestFirst(openCharges, toCents(body.amount)).allocations   (@ks/shared)
    //  4. insert payment + payment_allocations
    //  5. audit(db, { action: "payment.create", ... })
    throw notImplemented("Recording payments");
  });

  app.post("/payments/:id/void", { preHandler: app.guard("payments.write") }, async (req) => {
    voidSchema.parse(req.body);
    // TODO: set voided_at / void_reason / voided_by (never delete); audit "payment.void"; refuse if the month is closed.
    throw notImplemented("Voiding payments");
  });
};
