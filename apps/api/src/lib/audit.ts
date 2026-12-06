import { auditLog } from "../db/schema";
import type { Db } from "../db/client";

export interface AuditEntry {
  actorUserId: string | null;
  action: string; // payment.create, payment.void, member.import, user.password_changed ...
  entity: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
}

export async function audit(db: Db, e: AuditEntry) {
  await db.insert(auditLog).values({
    actorUserId: e.actorUserId,
    action: e.action,
    entity: e.entity,
    entityId: e.entityId,
    before: e.before as never,
    after: e.after as never,
  });
}
