import { eq } from "drizzle-orm";
import { PERMISSIONS, ROLES, ROLE_PERMISSIONS } from "@ks/shared";
import { loadConfig } from "../config";
import { createDb } from "./client";
import { expenseCategories, feeTiers, permissions, rolePermissions, roles } from "./schema";

const { db, pool } = createDb(loadConfig().DATABASE_URL);

const LABELS: Record<(typeof ROLES)[number], string> = {
  super_admin: "Super admin",
  admin: "Admin",
  moderator: "Moderator",
  editor: "Editor",
  member: "Member",
};

for (const key of PERMISSIONS) await db.insert(permissions).values({ key }).onConflictDoNothing();
for (const key of ROLES) await db.insert(roles).values({ key, label: LABELS[key] }).onConflictDoNothing();

const allPerms = await db.select().from(permissions);
for (const role of await db.select().from(roles)) {
  const wanted = ROLE_PERMISSIONS[role.key as (typeof ROLES)[number]] ?? [];
  for (const p of allPerms.filter((p) => wanted.includes(p.key as never))) {
    await db.insert(rolePermissions).values({ roleId: role.id, permissionId: p.id }).onConflictDoNothing();
  }
}

for (const name of ["Court fee", "Shuttle barrels", "Team entertainment", "Tournament fees and tour expenses", "Other"]) {
  await db.insert(expenseCategories).values({ name }).onConflictDoNothing();
}

if ((await db.select().from(feeTiers).where(eq(feeTiers.effectiveFrom, "2026-01-01"))).length === 0) {
  await db.insert(feeTiers).values([
    { name: "Full", amount: "4000.00", effectiveFrom: "2026-01-01" },
    { name: "Medium", amount: "3500.00", effectiveFrom: "2026-01-01" },
    { name: "Basic", amount: "2500.00", effectiveFrom: "2026-01-01" },
  ]);
}

await pool.end();
console.log("seed complete");
