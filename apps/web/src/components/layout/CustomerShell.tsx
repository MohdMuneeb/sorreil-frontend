'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, LogOut } from 'lucide-react';
import Link from 'next/link';
import { WorkflowNotifications } from '@/components/customer/WorkflowNotifications';
import { CustomerSession } from '@/features/customer-access/CustomerSession';
import {
  getActiveCustomer,
  signOutCustomer,
  type CustomerProfile,
} from '@/features/customer-access/demoStore';
import { Button } from '@/components/ui/button';
import { Brand } from './Brand';
import { CustomerNav } from './CustomerNav';

export function CustomerShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<CustomerProfile | null>();
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    function checkSession() {
      try {
        const current = getActiveCustomer();
        setProfile(current);
        if (!current) router.replace('/login');
      } catch {
        setStorageError(true);
      }
    }
    checkSession();
    // Recheck when the browser restores a cached page after logout.
    window.addEventListener('pageshow', checkSession);
    return () => window.removeEventListener('pageshow', checkSession);
  }, [router]);

  if (storageError)
    return (
      <main className="p-6 text-navy">
        Allow browser session storage to open the demo workspace.
      </main>
    );
  if (!profile)
    return (
      <main className="p-6 text-navy" role="status">
        {profile === null ? 'Opening login…' : 'Opening your workspace…'}
      </main>
    );

  return (
    <CustomerSession.Provider value={profile}>
      <div className="flex min-h-dvh bg-[#f2f2f2]">
        <CustomerNav />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 bg-white px-4 py-3 sm:px-6">
            <div className="md:hidden">
              <Brand href="/customer/dashboard" />
            </div>
            <div className="hidden min-w-0 md:block">
              <p className="text-xs font-semibold text-slate-600">Customer workspace · Demo</p>
              <p className="truncate font-bold text-navy">{profile.name}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <WorkflowNotifications />
              <details className="relative">
                <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1 rounded-md border bg-white px-3 text-sm font-semibold text-navy">
                  Account <ChevronDown aria-hidden className="size-4" />
                </summary>
                <div className="absolute right-0 z-30 grid w-40 gap-2 rounded-xl border bg-white p-2 shadow-sm">
                  <Link
                    href="/customer/profile"
                    onClick={(event) =>
                      event.currentTarget.closest('details')?.removeAttribute('open')
                    }
                    className="px-3 py-2 text-sm font-semibold text-navy"
                  >
                    My account
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => {
                      signOutCustomer();
                      setProfile(null);
                      router.replace('/login');
                    }}
                  >
                    <LogOut aria-hidden className="size-4" /> Log out
                  </Button>
                </div>
              </details>
            </div>
          </header>
          <main
            key={profile.id}
            className="mx-auto max-w-6xl px-4 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-8"
          >
            {children}
          </main>
        </div>
      </div>
    </CustomerSession.Provider>
  );
}
