// Creates the first super admin:
//   pnpm create-admin -- --name "Supun Batagoda" --whatsapp 0771234567 [--password "..."]
// Without --password a random one-time password is generated and printed.
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { normalizeLkWhatsapp } from "@ks/shared";
import { hashPassword } from "../auth/password";
import { loadConfig } from "../config";
import { createDb } from "../db/client";
import { roles, userRoles, users } from "../db/schema";

const args = Object.fromEntries(
  process.argv.slice(2).flatMap((a, i, all) => (a.startsWith("--") ? [[a.slice(2), all[i + 1]]] : [])),
);
if (!args.name || !args.whatsapp) {
  console.error('Usage: pnpm create-admin -- --name "Full Name" --whatsapp 0771234567 [--password "..."]');
  process.exit(1);
}

const { db, pool } = createDb(loadConfig().DATABASE_URL);
const [role] = await db.select().from(roles).where(eq(roles.key, "super_admin")).limit(1);
if (!role) {
  console.error("Roles are missing. Run `pnpm db:seed` first.");
  process.exit(1);
}

const password = args.password ?? randomBytes(9).toString("base64url");
const username = normalizeLkWhatsapp(args.whatsapp);
const [user] = await db
  .insert(users)
  .values({
    whatsappE164: username,
    displayName: args.name,
    passwordHash: await hashPassword(password),
    status: "invited",
    mustChangePassword: true, // you choose your own password at first sign-in
    inviteExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
  })
  .returning();
await db.insert(userRoles).values({ userId: user!.id, roleId: role.id });
await pool.end();

console.log(`Super admin created.\n  username: ${username}\n  one-time password: ${password}\nSign in, then you will be asked to set a new password.`);
