// Display fixtures for the frontend preview. Production quotes come from the API.
export const sampleRateTiers = [
  { upToGrams: 500, airCents: 120000, seaCents: 85000 },
  { upToGrams: 1000, airCents: 190000, seaCents: 130000 },
  { upToGrams: 2500, airCents: 360000, seaCents: 240000 },
  { upToGrams: 5000, airCents: 640000, seaCents: 420000 },
] as const;

const jmd = new Intl.NumberFormat('en-JM', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatSampleRate(cents: number) {
  return `JMD ${jmd.format(cents / 100)}`;
}

export type ShippingEstimateRequest = { weight: number; unit: string; method: string };

export function estimateDemoFreight({ weight, unit, method }: ShippingEstimateRequest) {
  if (
    !Number.isFinite(weight) ||
    weight <= 0 ||
    !['kg', 'lb'].includes(unit) ||
    !['Air', 'Sea'].includes(method)
  )
    return null;

  const grams = weight * (unit === 'lb' ? 453.59237 : 1000);
  const tier = sampleRateTiers.find(({ upToGrams }) => grams <= upToGrams);
  if (!tier) return null;

  return {
    grams,
    upToGrams: tier.upToGrams,
    amountCents: method === 'Air' ? tier.airCents : tier.seaCents,
    currency: 'JMD' as const,
  };
}
