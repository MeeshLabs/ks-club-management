import type { FastifyPluginAsync } from "fastify";
import { createClubIncomeSchema } from "@ks/shared";
import { clubIncome } from "../../db/schema";
import { notImplemented } from "../../lib/http";

/** Tournament prizes, donations and any money in that is not a member fee. */
export const incomeRoutes: FastifyPluginAsync = async (app) => {
  app.get("/club-income", { preHandler: app.guard("dashboard.club.read") }, () => app.db.select().from(clubIncome));

  app.post("/club-income", { preHandler: app.guard("expenses.write") }, async (req) => {
    createClubIncomeSchema.parse(req.body);
    // TODO: idempotent insert + audit "club_income.create".
    throw notImplemented("Recording club income");
  });
};
