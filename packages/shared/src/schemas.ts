import { z } from "zod";

export const moneyString = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, "Use a positive amount like 4000 or 4000.50");

export const periodSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM");

export const loginSchema = z.object({
  username: z.string().trim().min(5).max(20), // WhatsApp number in any common format
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(10, "At least 10 characters")
      .regex(/[A-Za-z]/, "Include a letter")
      .regex(/\d/, "Include a number"),
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: "New password must be different",
    path: ["newPassword"],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  email: z.string().email().optional().or(z.literal("")),
  emergencyContactName: z.string().trim().max(60).optional(),
  emergencyContactPhone: z.string().trim().max(20).optional(),
  playingLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  photoKey: z.string().optional(), // R2 object key after a signed upload
  remindersConsent: z.boolean(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const accountSettingsSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  email: z.string().email().optional().or(z.literal("")),
  whatsapp: z.string().trim().min(1),
  currentPassword: z.string().optional(),
});
export type AccountSettingsInput = z.infer<typeof accountSettingsSchema>;

export const createPaymentSchema = z.object({
  idempotencyKey: z.string().uuid(),
  memberId: z.string().uuid(),
  amount: moneyString,
  receivedOn: z.string().date(),
  method: z.enum(["bank_transfer", "cash", "other"]),
  reference: z.string().max(120).optional(),
  slipKey: z.string().optional(),
  /** Override automatic oldest-first allocation: chargeId -> amount */
  allocations: z.array(z.object({ chargeId: z.string().uuid(), amount: moneyString })).optional(),
});
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

export const voidSchema = z.object({ reason: z.string().trim().min(3).max(200) });

export const createExpenseSchema = z.object({
  idempotencyKey: z.string().uuid(),
  categoryId: z.string().uuid(),
  amount: moneyString,
  paidOn: z.string().date(),
  payee: z.string().max(120).optional(),
  description: z.string().max(300).optional(),
  tournamentId: z.string().uuid().optional(),
  receiptKey: z.string().optional(),
});
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const createClubIncomeSchema = z.object({
  idempotencyKey: z.string().uuid(),
  type: z.enum(["prize", "donation", "other"]),
  amount: moneyString,
  receivedOn: z.string().date(),
  description: z.string().max(300).optional(),
  tournamentId: z.string().uuid().optional(),
});

export const importMemberRowSchema = z.object({
  name: z.string().trim().min(2),
  whatsapp: z.string().min(9),
  feeTier: z.enum(["2500", "3500", "4000"]).optional(),
});
export const importMembersSchema = z.object({ rows: z.array(importMemberRowSchema).min(1) });
export type ImportMembersInput = z.infer<typeof importMembersSchema>;
