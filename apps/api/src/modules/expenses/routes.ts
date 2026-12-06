import type { FastifyPluginAsync } from "fastify";
import { between } from "drizzle-orm";
import { z } from "zod";
import { createExpenseSchema, periodSchema } from "@ks/shared";
import { expenses } from "../../db/schema";
import { notImplemented } from "../../lib/http";

export const expensesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/expenses", { preHandler: app.guard("dashboard.club.read") }, async (req) => {
    const { period } = z.object({ period: periodSchema.optional() }).parse(req.query);
    const q = app.db.select().from(expenses);
    return period ? q.where(between(expenses.paidOn, `${period}-01`, `${period}-31`)) : q;
  });

  app.post("/expenses", { preHandler: app.guard("expenses.write") }, async (req) => {
    createExpenseSchema.parse(req.body);
    // TODO: idempotent insert, refuse if the month is closed, audit "expense.create".
    throw notImplemented("Recording expenses");
  });
  // TODO: POST /expenses/:id/void, GET /expense-categories
};
