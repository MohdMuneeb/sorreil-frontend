// Default branch codes. Real branches will live in the database (M1);
// this list is only for seed data and tests.
export const DEFAULT_BRANCHES = [
  { code: 'KGN', name: 'Kingston' },
  { code: 'MBJ', name: 'Montego Bay' },
  { code: 'MDV', name: 'Mandeville' },
  { code: 'SAV', name: 'Savanna-la-Mar' },
  { code: 'SCZ', name: 'Santa Cruz' },
] as const;

export type BranchCode = (typeof DEFAULT_BRANCHES)[number]['code'];
