import { z } from 'zod';

export const roleSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  permissionCodes: z.array(z.string().min(1)).min(1),
});

export const locationSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(10),
  name: z.string().min(2),
  type: z.enum(['FLORIDA_WAREHOUSE', 'SORTING_CENTRE', 'BRANCH']),
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  parish: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().min(2),
  timezone: z.string().min(3),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const staffCreateSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  jobTitle: z.string().optional(),
  homeLocationId: z.string().uuid(),
  roleId: z.string().uuid(),
  locationId: z.string().uuid().nullable().optional(),
});

export const staffUpdateSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  jobTitle: z.string().nullable().optional(),
  homeLocationId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
});

export const staffAssignmentSchema = z.object({
  roleId: z.string().uuid(),
  locationId: z.string().uuid().nullable().optional(),
});

export const adminCustomerUpdateSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'CLOSED']).optional(),
  preferredBranchId: z.string().uuid().optional(),
  defaultMode: z.enum(['AIR', 'SEA']).optional(),
});
