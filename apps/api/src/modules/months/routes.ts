import type { FastifyPluginAsync } from "fastify";
import { notImplemented } from "../../lib/http";

export const monthsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/months/:period/summary", { preHandler: app.guard("dashboard.club.read") }, async (req) => {
    // TODO: opening + fees + income - expenses = closing, from the views.
    return { period: (req.params as { period: string }).period, closing: "0.00" };
  });

  // Locks the month and returns the difference between the sheet balance and the real bank balance.
  app.post("/months/:period/close", { preHandler: app.guard("months.close") }, async () => {
    // TODO: store month_closings row (bank balance entered by the treasurer); closed months become read-only.
    throw notImplemented("Closing a month");
  });
};
