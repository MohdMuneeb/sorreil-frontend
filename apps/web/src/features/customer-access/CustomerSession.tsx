'use client';

import { createContext, useContext } from 'react';
import type { CustomerProfile } from './demoStore';

export const CustomerSession = createContext<CustomerProfile | null>(null);

export function useCustomer() {
  const profile = useContext(CustomerSession);
  if (!profile) throw new Error('The customer workspace requires an active demo account.');
  return { session: profile };
}
