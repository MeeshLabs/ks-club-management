import { eq } from "drizzle-orm";
import { normalizeLkWhatsapp, type ImportMembersInput } from "@ks/shared";
import type { Config } from "../../config";
import type { Db } from "../../db/client";
import { feeTiers, members, roles, sessions, userRoles, users } from "../../db/schema";
import { hashPassword } from "../../auth/password";
import { initialPassword } from "../../auth/initial-password";
import { audit } from "../../lib/audit";
import { HttpError } from "../../lib/http";

const INVITE_DAYS = 7;
const inviteExpiry = () => new Date(Date.now() + INVITE_DAYS * 24 * 3600 * 1000);

export async function importMembers(db: Db, cfg: Config, actorId: string, input: ImportMembersInput) {
  const [memberRole] = await db.select().from(roles).where(eq(roles.key, "member")).limit(1);
  const tiers = await db.select().from(feeTiers);
  const results: { name: string; username: string; initialPassword: string; status: "created" | "failed"; error?: string }[] = [];

  for (const row of input.rows) {
    try {
      const username = normalizeLkWhatsapp(row.whatsapp);
      const password = initialPassword(row.name, cfg.INITIAL_PASSWORD_MODE);
      const passwordHash = await hashPassword(password);
      const tier = row.feeTier ? tiers.find((t) => Number(t.amount) === Number(row.feeTier)) : undefined;

      await db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            whatsappE164: username,
            displayName: row.name,
            passwordHash,
            status: "invited",
            mustChangePassword: true,
            inviteExpiresAt: inviteExpiry(),
          })
          .returning();
        if (memberRole) await tx.insert(userRoles).values({ userId: user!.id, roleId: memberRole.id });
        await tx.insert(members).values({ userId: user!.id, name: row.name, feeTierId: tier?.id });
        await audit(tx as unknown as Db, { actorUserId: actorId, action: "member.import", entity: "user", entityId: user!.id });
      });
      results.push({ name: row.name, username, initialPassword: password, status: "created" });
    } catch (e) {
      const msg = (e as { code?: string }).code === "23505" ? "This WhatsApp number already exists" : (e as Error).message;
      results.push({ name: row.name, username: row.whatsapp, initialPassword: "", status: "failed", error: msg });
    }
  }
  return { results };
}

/** Admin "reset to default": new one-time password, forced change, old sessions revoked. */
export async function resetPassword(db: Db, cfg: Config, actorId: string, memberId: string) {
  const [m] = await db.select().from(members).where(eq(members.id, memberId)).limit(1);
  if (!m?.userId) throw new HttpError(404, "This member has no login");
  const [u] = await db.select().from(users).where(eq(users.id, m.userId)).limit(1);
  if (!u) throw new HttpError(404, "User not found");

  const password = initialPassword(u.displayName, cfg.INITIAL_PASSWORD_MODE);
  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(password),
      mustChangePassword: true,
      status: "invited",
      inviteExpiresAt: inviteExpiry(),
      failedAttempts: 0,
      lockedUntil: null,
    })
    .where(eq(users.id, u.id));
  await db.delete(sessions).where(eq(sessions.userId, u.id));
  await audit(db, { actorUserId: actorId, action: "member.reset_password", entity: "user", entityId: u.id });
  return { username: u.whatsappE164, initialPassword: password };
}
