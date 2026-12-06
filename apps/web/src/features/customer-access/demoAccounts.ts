import { customerAccounts } from '@/mocks/fixtures';

export const demoPassword = 'SurreilDemo26!';
export const demoCode = '246810';
export const passwordMinLength = 8;

export const demoAccounts = customerAccounts.map((account, index) => ({
  ...account,
  type: index === 0 ? ('Personal' as const) : ('Business' as const),
  email: index === 0 ? 'personal@example.com' : 'business@example.com',
  mode: index === 0 ? ('Air' as const) : ('Sea' as const),
}));
