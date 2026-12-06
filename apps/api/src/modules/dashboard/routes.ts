import type { FastifyPluginAsync } from "fastify";

export const dashboardRoutes: FastifyPluginAsync = async (app) => {
  // Staff: cards + monthly table that feed the charts (mirror of the Excel Dashboard tab).
  app.get("/dashboard/club", { preHandler: app.guard("dashboard.club.read") }, async (req) => {
    const { year } = req.query as { year?: string };
    // TODO: read club_monthly_totals (apps/api/sql/views.sql) + opening balance from month_closings.
    return { year: Number(year ?? new Date().getFullYear()), cards: null, months: [] as unknown[] };
  });

  // "Who owes": one row per member with outstanding amount and months overdue.
  app.get("/dashboard/dues", { preHandler: app.guard("dashboard.club.read") }, async () => {
    // TODO: query the member_balances view; status PAID / PARTIAL / PENDING for the chosen month.
    return { rows: [] as unknown[] };
  });

  // A member's own status. Always filtered by the signed-in user's memberId, never by an id from the client.
  app.get("/dashboard/me", { preHandler: app.guard("self.read") }, async (req) => {
    // TODO: this member's charges, payments and pending amount only.
    return { memberId: req.user!.memberId, outstanding: "0.00", charges: [] as unknown[], payments: [] as unknown[] };
  });
};
