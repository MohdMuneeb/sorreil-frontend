'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ADMIN_NAV } from '@/lib/nav';
import { StaffProvider, useStaff } from '@/lib/demo-session';
import { hasPermission } from '@/lib/permissions';
import { staffAccounts } from '@/mocks/fixtures';
import { Brand } from './Brand';

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { session } = useStaff();
  const groups = new Map<string, typeof ADMIN_NAV>();
  for (const item of ADMIN_NAV) {
    if (!hasPermission(session, item.permission)) continue;
    const group = groups.get(item.group) ?? [];
    group.push(item);
    groups.set(item.group, group);
  }
  return (
    <nav aria-label="Staff navigation" className="space-y-5">
      {[...groups].map(([group, items]) => (
        <section key={group}>
          <h2 className="mb-1 px-3 text-xs font-semibold text-white/75">{group}</h2>
          {items.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? 'page' : undefined}
              className="flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm text-white hover:bg-white/10 focus-visible:outline-white aria-[current=page]:bg-orange aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </Link>
          ))}
        </section>
      ))}
    </nav>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { session, ready, change } = useStaff();
  if (!ready)
    return (
      <main aria-busy="true" className="p-6">
        Loading staff workspace…
      </main>
    );
  if (!session)
    return (
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <Brand />
        <h1 className="text-2xl font-bold text-navy">Demo session signed out</h1>
        <Button onClick={() => change('warehouse')}>Start staff demo</Button>
      </main>
    );

  return (
    <div className="flex min-h-dvh">
      <aside className="hidden w-64 shrink-0 bg-navy p-4 lg:block">
        <div className="mb-7">
          <Brand href="/admin" inverse />
        </div>
        <AdminNav />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 flex-wrap items-center gap-3 border-b border-navy/10 bg-white px-4 py-3 sm:px-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                aria-label="Open staff navigation"
                className="lg:hidden"
              >
                <Menu aria-hidden />
              </Button>
            </DialogTrigger>
            <DialogContent className="left-0 top-0 flex h-dvh max-h-none w-[min(18rem,90vw)] max-w-none translate-none flex-col rounded-none bg-navy text-white [&>button]:focus-visible:outline-white [&>button]:hover:bg-white/10">
              <DialogTitle className="pr-8 font-bold">
                <Brand href="/admin" inverse />
              </DialogTitle>
              <DialogDescription className="sr-only">Choose a staff workspace.</DialogDescription>
              <AdminNav onNavigate={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-bold text-navy">{session.name}</p>
            <p className="text-muted-foreground">
              {session.role} · {session.location}
            </p>
          </div>
          {hasPermission(session, 'demo.packages.view') ||
          hasPermission(session, 'demo.billing.view') ? (
            <Button asChild variant="outline">
              <Link href="/admin/workflow">Connected workflow</Link>
            </Button>
          ) : null}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Account</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle className="pr-10 text-lg font-bold text-navy">Staff account</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {session.name} · {session.location}
              </DialogDescription>
              {
                <label className="grid gap-2 text-sm font-semibold text-navy">
                  Demo staff role
                  <select
                    className="field"
                    value={session.id}
                    onChange={(event) => change(event.target.value)}
                  >
                    {staffAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.role}
                      </option>
                    ))}
                  </select>
                </label>
              }
              <Button variant="secondary" onClick={() => change(null)}>
                Log out of demo
              </Button>
            </DialogContent>
          </Dialog>
        </header>
        <main key={session.id} className="mx-auto max-w-7xl p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <StaffProvider>
      <Shell>{children}</Shell>
    </StaffProvider>
  );
}
