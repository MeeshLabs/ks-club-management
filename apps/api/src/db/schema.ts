import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Money columns are numeric(12,2). Rows in payments / expenses / club_income are
 * append-only: corrections are made by voiding (voided_at + reason) and re-entering.
 */
const money = (name: string) => numeric(name, { precision: 12, scale: 2 });
const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const userStatus = pgEnum("user_status", ["invited", "active", "locked", "disabled"]);
export const chargeType = pgEnum("charge_type", ["monthly", "arrears", "adjustment", "tournament"]);
export const paymentMethod = pgEnum("payment_method", ["bank_transfer", "cash", "other"]);
export const incomeType = pgEnum("income_type", ["prize", "donation", "other"]);

// ---------- identity & access ----------
export const users = pgTable(
  "users",
  {
    id: id(),
    whatsappE164: text("whatsapp_e164").notNull().unique(), // digits only, e.g. 94771234567
    displayName: text("display_name").notNull(),
    email: text("email"),
    passwordHash: text("password_hash").notNull(), // scrypt$N$r$p$salt$hash
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    status: userStatus("status").notNull().default("invited"),
    mustChangePassword: boolean("must_change_password").notNull().default(true),
    profileCompleted: boolean("profile_completed").notNull().default(false),
    inviteExpiresAt: timestamp("invite_expires_at", { withTimezone: true }),
    photoKey: text("photo_key"),
    emergencyContactName: text("emergency_contact_name"),
    emergencyContactPhone: text("emergency_contact_phone"),
    playingLevel: text("playing_level"),
    remindersConsent: boolean("reminders_consent").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("users_status_idx").on(t.status)],
);

/** Opaque session tokens. Only the SHA-256 of the token is stored (id), never the token itself. */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId), index("sessions_expires_idx").on(t.expiresAt)],
);

export const roles = pgTable("roles", {
  id: id(),
  key: text("key").notNull().unique(), // super_admin | admin | moderator | editor | member
  label: text("label").notNull(),
});

export const permissions = pgTable("permissions", {
  id: id(),
  key: text("key").notNull().unique(), // e.g. payments.write
  description: text("description"),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roleId] })],
);

// ---------- membership & fees ----------
export const feeTiers = pgTable("fee_tiers", {
  id: id(),
  name: text("name").notNull(), // Full / Medium / Basic
  amount: money("amount").notNull(),
  effectiveFrom: date("effective_from").notNull(),
});

/** People who play, with or without a login (past members keep their history). */
export const members = pgTable("members", {
  id: id(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }).unique(),
  name: text("name").notNull(),
  feeTierId: uuid("fee_tier_id").references(() => feeTiers.id), // null = inactive / no monthly fee
  activeFrom: date("active_from"),
  activeTo: date("active_to"),
  createdAt: createdAt(),
});

export const charges = pgTable(
  "charges",
  {
    id: id(),
    memberId: uuid("member_id").notNull().references(() => members.id),
    period: text("period").notNull(), // YYYY-MM
    type: chargeType("type").notNull().default("monthly"),
    amount: money("amount").notNull(),
    note: text("note"),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: createdAt(),
  },
  // generating charges twice for the same month is safe
  (t) => [uniqueIndex("charges_member_period_type_uq").on(t.memberId, t.period, t.type)],
);

// ---------- money in ----------
export const payments = pgTable(
  "payments",
  {
    id: id(),
    idempotencyKey: uuid("idempotency_key").notNull().unique(),
    memberId: uuid("member_id").notNull().references(() => members.id),
    amount: money("amount").notNull(),
    receivedOn: date("received_on").notNull(),
    method: paymentMethod("method").notNull(),
    reference: text("reference"),
    slipKey: text("slip_key"), // R2 object key
    recordedBy: uuid("recorded_by").notNull().references(() => users.id),
    voidedAt: timestamp("voided_at", { withTimezone: true }),
    voidReason: text("void_reason"),
    voidedBy: uuid("voided_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("payments_member_idx").on(t.memberId), index("payments_received_idx").on(t.receivedOn)],
);

export const paymentAllocations = pgTable(
  "payment_allocations",
  {
    paymentId: uuid("payment_id").notNull().references(() => payments.id),
    chargeId: uuid("charge_id").notNull().references(() => charges.id),
    amount: money("amount").notNull(),
  },
  (t) => [primaryKey({ columns: [t.paymentId, t.chargeId] })],
);

export const tournaments = pgTable("tournaments", {
  id: id(),
  name: text("name").notNull(),
  startsOn: date("starts_on"),
  note: text("note"),
});

export const clubIncome = pgTable("club_income", {
  id: id(),
  idempotencyKey: uuid("idempotency_key").notNull().unique(),
  type: incomeType("type").notNull(),
  amount: money("amount").notNull(),
  receivedOn: date("received_on").notNull(),
  description: text("description"),
  tournamentId: uuid("tournament_id").references(() => tournaments.id),
  recordedBy: uuid("recorded_by").notNull().references(() => users.id),
  voidedAt: timestamp("voided_at", { withTimezone: true }),
  voidReason: text("void_reason"),
  createdAt: createdAt(),
});

// ---------- money out ----------
export const expenseCategories = pgTable("expense_categories", {
  id: id(),
  name: text("name").notNull().unique(), // Court fee, Shuttle barrels, ...
});

export const expenses = pgTable(
  "expenses",
  {
    id: id(),
    idempotencyKey: uuid("idempotency_key").notNull().unique(),
    categoryId: uuid("category_id").notNull().references(() => expenseCategories.id),
    amount: money("amount").notNull(),
    paidOn: date("paid_on").notNull(),
    payee: text("payee"),
    description: text("description"),
    tournamentId: uuid("tournament_id").references(() => tournaments.id),
    receiptKey: text("receipt_key"),
    recordedBy: uuid("recorded_by").notNull().references(() => users.id),
    voidedAt: timestamp("voided_at", { withTimezone: true }),
    voidReason: text("void_reason"),
    createdAt: createdAt(),
  },
  (t) => [index("expenses_paid_on_idx").on(t.paidOn)],
);

// ---------- control ----------
export const monthClosings = pgTable("month_closings", {
  period: text("period").primaryKey(), // YYYY-MM
  openingBalance: money("opening_balance").notNull(),
  closingBalance: money("closing_balance").notNull(),
  bankBalance: money("bank_balance"), // entered by treasurer at close
  closedBy: uuid("closed_by").notNull().references(() => users.id),
  closedAt: timestamp("closed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reminders = pgTable("reminders", {
  id: id(),
  memberId: uuid("member_id").notNull().references(() => members.id),
  period: text("period").notNull(),
  channel: text("channel").notNull(), // whatsapp_link | email
  sentBy: uuid("sent_by").references(() => users.id),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorUserId: uuid("actor_user_id").references(() => users.id),
    action: text("action").notNull(), // payment.create, payment.void, role.assign ...
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_entity_idx").on(t.entity, t.entityId)],
);
