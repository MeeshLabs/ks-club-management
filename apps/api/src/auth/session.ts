import { and, eq, gt } from "drizzle-orm";
import type { FastifyReply } from "fastify";
import { permissionsForRoles, type Permission, type Role } from "@ks/shared";
import type { Config } from "../config";
import type { Db } from "../db/client";
import { members, roles, sessions, userRoles, users } from "../db/schema";
import { hashToken, newSessionToken } from "./tokens";

export const SESSION_COOKIE = "ks_session";

export interface AuthUser {
  id: string;
  displayName: string;
  whatsapp: string;
  email: string | null;
  roles: Role[];
  permissions: Set<Permission>;
  mustChangePassword: boolean;
  profileCompleted: boolean;
  memberId: string | null;
}

export async function loadSession(db: Db, token: string): Promise<{ sessionId: string; user: AuthUser } | null> {
  const sessionId = hashToken(token);
  const [row] = await db
    .select({ u: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, new Date())))
    .limit(1);
  if (!row) return null;
  const u = row.u;
  if (u.status === "disabled" || u.status === "locked") return null;

  const roleRows = await db
    .select({ key: roles.key })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, u.id));
  const roleKeys = roleRows.map((r) => r.key as Role);
  const [m] = await db.select({ id: members.id }).from(members).where(eq(members.userId, u.id)).limit(1);

  return {
    sessionId,
    user: {
      id: u.id,
      displayName: u.displayName,
      whatsapp: u.whatsappE164,
      email: u.email,
      roles: roleKeys,
      permissions: permissionsForRoles(roleKeys),
      mustChangePassword: u.mustChangePassword,
      profileCompleted: u.profileCompleted,
      memberId: m?.id ?? null,
    },
  };
}

export async function createSession(db: Db, cfg: Config, userId: string, userAgent?: string) {
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + cfg.SESSION_DAYS * 24 * 3600 * 1000);
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt, userAgent });
  return { token, expiresAt };
}

export function setSessionCookie(reply: FastifyReply, cfg: Config, token: string, expiresAt: Date) {
  reply.setCookie(SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    secure: cfg.COOKIE_SECURE,
    sameSite: "lax",
    domain: cfg.COOKIE_DOMAIN,
    expires: expiresAt,
  });
}

export function clearSessionCookie(reply: FastifyReply, cfg: Config) {
  reply.clearCookie(SESSION_COOKIE, { path: "/", domain: cfg.COOKIE_DOMAIN });
}

export const publicMe = (u: AuthUser) => ({
  id: u.id,
  displayName: u.displayName,
  whatsapp: u.whatsapp,
  email: u.email,
  roles: u.roles,
  permissions: [...u.permissions],
  mustChangePassword: u.mustChangePassword,
  profileCompleted: u.profileCompleted,
  memberId: u.memberId,
});
