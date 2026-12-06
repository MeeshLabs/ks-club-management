import { and, eq, gte, isNotNull, isNull, lte, or } from "drizzle-orm";
import type { Db } from "../../db/client";
import { charges, feeTiers, members } from "../../db/schema";

/**
 * One monthly charge per active member at their tier amount.
 * Safe to run twice: the unique index (member, period, type) skips rows that exist.
 */
export async function generateForPeriod(db: Db, period: string, createdBy: string | null) {
  const monthStart = `${period}-01`;
  const active = await db
    .select({ memberId: members.id, amount: feeTiers.amount })
    .from(members)
    .innerJoin(feeTiers, eq(feeTiers.id, members.feeTierId))
    .where(
      and(
        isNotNull(members.feeTierId),
        or(isNull(members.activeFrom), lte(members.activeFrom, monthStart)),
        or(isNull(members.activeTo), gte(members.activeTo, monthStart)),
      ),
    );
  if (active.length === 0) return { period, created: 0 };

  const inserted = await db
    .insert(charges)
    .values(active.map((m) => ({ memberId: m.memberId, period, type: "monthly" as const, amount: m.amount, createdBy })))
    .onConflictDoNothing()
    .returning({ id: charges.id });
  return { period, created: inserted.length };
}

export const currentPeriod = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
