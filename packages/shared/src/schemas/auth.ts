import { z } from 'zod';

export const passwordSchema = z.string().min(12).max(128);
export const registerPersonalSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dob: z.string().date(),
  trn: z.string().regex(/^\d{9}$/),
  phone: z.string().min(6),
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  parish: z.string().min(1),
  preferredBranchId: z.string().uuid(),
  defaultMode: z.enum(['AIR', 'SEA']),
  termsVersion: z.string().min(1),
});
export const registerBusinessSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  legalName: z.string().min(1),
  registrationNumber: z.string().min(1),
  primaryContactName: z.string().min(1),
  primaryContactEmail: z.string().email(),
  primaryContactPhone: z.string().min(6),
  billingContactName: z.string().min(1).optional(),
  billingContactEmail: z.string().email().optional(),
  billingSameAsPrimary: z.boolean().default(true),
  businessPhone: z.string().min(6),
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  parish: z.string().min(1),
  preferredBranchId: z.string().uuid(),
  defaultMode: z.enum(['AIR', 'SEA']),
  termsVersion: z.string().min(1),
});
export const verifyEmailSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().default(false),
});
export const emailSchema = z.object({ email: z.string().email() });
export const resetPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
  password: passwordSchema,
});
export const updateProfileSchema = z.object({
  phone: z.string().min(6).optional(),
  addressLine1: z.string().min(1).optional(),
  addressLine2: z.string().optional(),
  parish: z.string().min(1).optional(),
  preferredBranchId: z.string().uuid().optional(),
  defaultMode: z.enum(['AIR', 'SEA']).optional(),
});
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});
export const staffSetupPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
  password: passwordSchema,
});
export type RegisterPersonalInput = z.infer<typeof registerPersonalSchema>;
export type RegisterBusinessInput = z.infer<typeof registerBusinessSchema>;
