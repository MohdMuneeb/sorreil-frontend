import { z } from "zod";
import { api } from "@/lib/api";

export interface ShippingInput {
  weight: number;
  weightUnit: "lbs" | "kg";
  length: number;
  width: number;
  height: number;
  dimensionUnit: "in" | "cm";
  declaredValue: number;
  currency: "USD" | "JMD";
}

const shippingQuotesSchema = z.array(z.object({
  method: z.enum(["air", "sea"]),
  actual: z.number(),
  volumetric: z.number(),
  chargeable: z.number(),
  freight: z.number(),
  handling: z.number(),
  total: z.number(),
}));

export type ShippingQuote = z.infer<typeof shippingQuotesSchema>[number];

export async function calculateShipping(
  input: ShippingInput
): Promise<ShippingQuote[]> {
  const response = await api<unknown>(
    "/shipping/quote",
    {
      method: "POST",
      body: input,
    }
  );
  return shippingQuotesSchema.parse(response);
}

export async function estimateShipping(
  input: ShippingInput
): Promise<ShippingQuote[]> {
  return calculateShipping(input);
}