'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { staffAccounts, type StaffSession } from '@/mocks/fixtures';
import { hasPermission, type Permission } from './permissions';

const StaffContext = createContext<{
  session: StaffSession | null;
  change: (id: string | null) => void;
  ready: boolean;
}>({ session: null, change: () => {}, ready: false });

export function StaffProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const actual = sessionStorage.getItem('surreil-demo-staff');
    setId(actual === 'signed-out' ? null : (actual ?? 'warehouse'));
    setReady(true);
  }, []);
  function change(next: string | null) {
    sessionStorage.setItem('surreil-demo-staff', next ?? 'signed-out');
    setId(next);
  }
  const session = staffAccounts.find((account) => account.id === id) ?? null;
  return (
    <StaffContext.Provider value={{ session, change, ready }}>{children}</StaffContext.Provider>
  );
}

export function useStaff() {
  return useContext(StaffContext);
}

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return hasPermission(useStaff().session, permission) ? children : fallback;
}

export function AccessDenied() {
  return (
    <div className="panel">
      <h1 className="text-xl font-bold text-navy">Access denied</h1>
      <p className="mt-2 text-muted-foreground">Your demo staff role cannot open this page.</p>
    </div>
  );
}
