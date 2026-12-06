'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useStaff } from '@/lib/demo-session';
import { ADMIN_NAV } from '@/lib/nav';
import { hasPermission } from '@/lib/permissions';

const actions = new Map([
  ['/admin/packages', 'Search, filter and review packages within your assigned location.'],
  ['/admin/scan', 'Scan incoming barcodes at the Florida warehouse.'],
  ['/admin/sorting/scan', 'Look up barcodes at the Jamaica sorting centre.'],
]);

export function StaffDashboard() {
  const { session } = useStaff();
  const tools = ADMIN_NAV.filter(
    ({ href, permission }) => actions.has(href) && hasPermission(session, permission),
  );

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-navy p-6 text-white sm:p-8">
        <Badge className="mb-4 bg-white/10 text-white">Staff demo</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Staff workspace</h1>
        <p className="mt-3 text-sm text-white/80">
          {session?.role} · {session?.location}
        </p>
      </header>
      {tools.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map(({ href, label, icon: Icon }) => (
            <Card key={href}>
              <CardContent className="space-y-3">
                <Icon aria-hidden className="size-6 text-navy" />
                <h2 className="font-bold text-navy">{label}</h2>
                <p className="text-sm leading-6 text-slate-600">{actions.get(href)}</p>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 text-sm font-bold text-navy hover:underline"
                >
                  Open {label.toLowerCase()} <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="panel text-sm text-slate-600">
          Your role has no package or scanner tools in this demo. Use the staff menu for your
          assigned areas.
        </p>
      )}
      <Link href="/design-system" className="inline-block text-sm font-bold text-navy underline">
        View the design system
      </Link>
    </div>
  );
}
