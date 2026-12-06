'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { packageStage, stages, usePortalPackages } from './CustomerPackages';
import { WarehouseAddress } from './WarehouseAddress';
import { useCustomer } from '@/features/customer-access/CustomerSession';

export function CustomerDashboard() {
  const { session } = useCustomer();
  const result = usePortalPackages();
  const packages = result.state === 'ready' ? result.data : [];
  const recent = [...packages].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const metrics = Object.entries(stages).map(([key, label]) => ({
    key,
    label,
    count: packages.filter(({ status }) => packageStage(status) === key).length,
  }));

  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-3xl bg-navy p-5 text-white sm:p-8 xl:grid-cols-[1fr_310px]">
        <div className="min-w-0">
          <Badge className="mb-4 bg-white/10 text-white">{session.type} account</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your shipping dashboard
          </h1>
          <p className="mt-3 break-words text-sm leading-6 text-slate-200">
            {session.type === 'Business' ? 'Manage shipments for' : 'Welcome back,'} {session.name}.
          </p>
          <Button asChild className="mt-5 bg-orange font-bold text-navy hover:bg-orange/80">
            <Link href="/customer/packages">
              View my packages <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="outline" className="text-navy">
              <Link href="/customer/packages/new">Create pre-alert</Link>
            </Button>
            <Button asChild variant="outline" className="text-navy">
              <Link href="/customer/shipping-calculator">Shipping calculator</Link>
            </Button>
            <Button asChild variant="outline" className="text-navy">
              <Link href="/customer/getting-started">Getting started</Link>
            </Button>
          </div>
        </div>
        <div className="self-center text-sm text-white/85">
          {session.contactName && <p>Primary contact: {session.contactName}</p>}
          <p>
            {session.branch} / {session.mode} freight
          </p>
        </div>
      </section>
      <WarehouseAddress />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Shipment overview">
        {metrics.map(({ label, count }) => (
          <Card key={label} className="gap-3 py-4">
            <CardContent className="flex items-center gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-600">{label}</p>
                <p className="text-2xl font-extrabold text-navy">
                  {result.state === 'ready' ? count : '—'}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-navy">Recent packages</CardTitle>
        </CardHeader>
        <CardContent>
          {result.state === 'loading' && <p role="status">Loading packages…</p>}
          {result.state === 'error' && (
            <p role="alert" className="text-destructive">
              {result.message}
            </p>
          )}
          {result.state === 'ready' &&
            (recent.length ? (
              <ul className="divide-y divide-navy/10">
                {recent.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <p className="font-semibold text-navy">{item.merchant}</p>
                      <p className="font-mono text-xs text-slate-600">{item.barcode}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-3 rounded-xl bg-slate-50 p-5 text-sm text-slate-700">
                <p>This account has no packages yet.</p>
                <Link className="font-bold text-navy underline" href="/customer/getting-started">
                  Copy your USA address and see how to get started
                </Link>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
