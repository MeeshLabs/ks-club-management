import type { FastifyPluginAsync } from "fastify";

export const remindersRoutes: FastifyPluginAsync = async (app) => {
  // Members with a pending amount, each with a pre-filled WhatsApp click-to-chat link (whatsappLink in @ks/shared).
  app.get("/reminders/pending", { preHandler: app.guard("reminders.send") }, async () => {
    // TODO: member_balances where outstanding > 0 and reminders_consent = true,
    // skipping members already reminded for this period (reminders table).
    return { items: [] as unknown[] };
  });
  // TODO: POST /reminders/:memberId/sent (log it)
};
