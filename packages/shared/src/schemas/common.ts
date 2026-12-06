import { z } from 'zod';

// Money is always whole cents plus a currency. Never use decimals for money.
export const moneySchema = z.object({
  amount: z.number().int(),
  currency: z.enum(['JMD', 'USD']),
});
export type Money = z.infer<typeof moneySchema>;

// Response of GET /api/v1/health
export const healthResponseSchema = z.object({
  data: z.object({
    status: z.literal('ok'),
    time: z.string(),
  }),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;
