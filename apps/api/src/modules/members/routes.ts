import type { FastifyPluginAsync } from "fastify";
import { importMembersSchema } from "@ks/shared";
import { members } from "../../db/schema";
import { importMembers, resetPassword } from "./service";

export const membersRoutes: FastifyPluginAsync = async (app) => {
  app.get("/members", { preHandler: app.guard("dashboard.club.read") }, () => app.db.select().from(members));

  // Creates logins. Returns the initial passwords ONCE so the admin can hand them out.
  app.post("/members/import", { preHandler: app.guard("members.manage") }, async (req) =>
    importMembers(app.db, app.config, req.user!.id, importMembersSchema.parse(req.body)),
  );

  app.post("/members/:id/reset-password", { preHandler: app.guard("members.manage") }, async (req) =>
    resetPassword(app.db, app.config, req.user!.id, (req.params as { id: string }).id),
  );

  // TODO: PATCH /members/:id (fee tier, active_to), DELETE /members/:id (deactivate)
};
