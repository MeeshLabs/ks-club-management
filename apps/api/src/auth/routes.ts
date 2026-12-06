import { and, eq, ne } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";
import { accountSettingsSchema, changePasswordSchema, loginSchema, normalizeLkWhatsapp, profileSchema } from "@ks/shared";
import { audit } from "../lib/audit";
import { HttpError } from "../lib/http";
import { sessions, users } from "../db/schema";
import { nextLockState } from "./lockout";
import { hashPassword, verifyPassword } from "./password";
import { SESSION_COOKIE, clearSessionCookie, createSession, loadSession, publicMe, setSessionCookie } from "./session";
import { hashToken } from "./tokens";

const tightLimit = { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } };

let dummyHash: Promise<string> | undefined;
/** Verified against when the username does not exist, so response time does not reveal valid numbers. */
const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password"));

export const authRoutes: FastifyPluginAsync = async (app) => {
  const { db, config } = app;

  app.post("/auth/login", tightLimit, async (req, reply) => {
    const input = loginSchema.parse(req.body);
    const invalid = new HttpError(401, "Wrong WhatsApp number or password");

    let username: string;
    try {
      username = normalizeLkWhatsapp(input.username);
    } catch {
      await verifyPassword(input.password, await getDummyHash());
      throw invalid;
    }

    const [user] = await db.select().from(users).where(eq(users.whatsappE164, username)).limit(1);
    if (!user) {
      await verifyPassword(input.password, await getDummyHash());
      throw invalid;
    }

    const now = new Date();
    if (user.status === "disabled" || user.status === "locked") throw new HttpError(403, "This account is not active. Ask an admin.");
    if (user.lockedUntil && user.lockedUntil > now) throw new HttpError(429, "Too many attempts. Try again in a few minutes.");
    if (user.status === "invited" && user.inviteExpiresAt && user.inviteExpiresAt < now) {
      throw new HttpError(403, "Your invite has expired. Ask an admin to reset your password.");
    }

    if (!(await verifyPassword(input.password, user.passwordHash))) {
      await db.update(users).set(nextLockState(user.failedAttempts + 1, now)).where(eq(users.id, user.id));
      throw invalid;
    }

    await db.update(users).set({ failedAttempts: 0, lockedUntil: null }).where(eq(users.id, user.id));
    const { token, expiresAt } = await createSession(db, config, user.id, req.headers["user-agent"]);
    setSessionCookie(reply, config, token, expiresAt);

    // Same shape as GET /me so the web app can use the response directly.
    const loaded = await loadSession(db, token);
    return publicMe(loaded!.user);
  });

  app.post("/auth/logout", async (req, reply) => {
    const token = req.cookies[SESSION_COOKIE];
    if (token) await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
    clearSessionCookie(reply, config);
    return { ok: true };
  });

  app.get("/me", { preHandler: app.guard(undefined, { allowOnboarding: true }) }, async (req) => publicMe(req.user!));

  app.post(
    "/auth/change-password",
    { preHandler: app.guard(undefined, { allowOnboarding: true }), ...tightLimit },
    async (req) => {
      const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
      const user = req.user!;
      const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
      if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
        throw new HttpError(400, "Current password is incorrect");
      }
      await db
        .update(users)
        .set({ passwordHash: await hashPassword(newPassword), mustChangePassword: false, status: "active", inviteExpiresAt: null })
        .where(eq(users.id, user.id));
      // sign out every other device
      await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.id, req.sessionId!)));
      await audit(db, { actorUserId: user.id, action: "user.password_changed", entity: "user", entityId: user.id });
      return { ok: true };
    },
  );

  app.patch("/auth/profile", { preHandler: app.guard(undefined, { allowOnboarding: true }) }, async (req) => {
    const input = profileSchema.parse(req.body);
    await db
      .update(users)
      .set({
        displayName: input.displayName,
        email: input.email || null,
        emergencyContactName: input.emergencyContactName,
        emergencyContactPhone: input.emergencyContactPhone,
        playingLevel: input.playingLevel,
        photoKey: input.photoKey,
        remindersConsent: input.remindersConsent,
        profileCompleted: true,
      })
      .where(eq(users.id, req.user!.id));
    return { ok: true };
  });

  app.patch("/auth/account-settings", { preHandler: app.guard(undefined, { allowOnboarding: true }) }, async (req) => {
    const input = accountSettingsSchema.parse(req.body);
    const user = req.user!;
    const [current] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
    if (!current) throw new HttpError(404, "Account not found");

    let whatsapp: string;
    try {
      whatsapp = normalizeLkWhatsapp(input.whatsapp);
    } catch {
      throw new HttpError(400, "Enter a valid Sri Lankan mobile number");
    }

    const phoneChanged = whatsapp !== current.whatsappE164;
    if (phoneChanged) {
      if (!input.currentPassword || !(await verifyPassword(input.currentPassword, current.passwordHash))) {
        throw new HttpError(400, "Enter your current password to change your WhatsApp number");
      }
      const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.whatsappE164, whatsapp)).limit(1);
      if (existing) throw new HttpError(409, "That WhatsApp number is already linked to another account");
    }

    await db.update(users).set({ displayName: input.displayName, email: input.email || null, whatsappE164: whatsapp }).where(eq(users.id, user.id));
    if (phoneChanged) {
      await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.id, req.sessionId!)));
    }
    await audit(db, {
      actorUserId: user.id,
      action: "user.account_settings_updated",
      entity: "user",
      entityId: user.id,
      before: { displayName: current.displayName, email: current.email, whatsapp: current.whatsappE164 },
      after: { displayName: input.displayName, email: input.email || null, whatsapp },
    });
    return { ok: true };
  });
};
