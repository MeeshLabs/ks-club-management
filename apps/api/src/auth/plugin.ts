import fp from "fastify-plugin";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { Permission } from "@ks/shared";
import type { Config } from "../config";
import type { Db } from "../db/client";
import { SESSION_COOKIE, loadSession, type AuthUser } from "./session";

declare module "fastify" {
  interface FastifyRequest {
    user: AuthUser | null;
    sessionId: string | null;
  }
  interface FastifyInstance {
    config: Config;
    db: Db;
    /**
     * Use as a route's preHandler:
     *   app.get("/x", { preHandler: app.guard() }, ...)                       signed in + onboarding done
     *   app.post("/y", { preHandler: app.guard("payments.write") }, ...)     ...and holds that permission
     *   app.get("/me", { preHandler: app.guard(undefined, { allowOnboarding: true }) }, ...)
     */
    guard(
      permission?: Permission,
      opts?: { allowOnboarding?: boolean },
    ): (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
  }
}

/**
 * One function does the three checks, in order:
 *  1. signed in (valid, unexpired session cookie; account active)
 *  2. onboarding finished (password changed + profile completed), unless allowOnboarding
 *  3. the route's permission is held by one of the user's roles
 * The web app repeats rule 2 in its router for a smoother experience; this is the check that protects data.
 */
export const authPlugin = fp(async (app) => {
  app.decorateRequest("user", null);
  app.decorateRequest("sessionId", null);

  app.decorate("guard", (permission, opts = {}) => async (req: FastifyRequest, reply: FastifyReply) => {
    const token = req.cookies[SESSION_COOKIE];
    if (!token) return reply.code(401).send({ message: "Not signed in" });

    const loaded = await loadSession(app.db, token);
    if (!loaded) return reply.code(401).send({ message: "Session expired" });
    req.user = loaded.user;
    req.sessionId = loaded.sessionId;

    const u = loaded.user;
    if (!opts.allowOnboarding && (u.mustChangePassword || !u.profileCompleted)) {
      return reply.code(403).send({ code: "ONBOARDING_REQUIRED", message: "Finish onboarding first" });
    }
    if (permission && !u.permissions.has(permission)) {
      return reply.code(403).send({ message: "You do not have permission to do that" });
    }
  });
});
