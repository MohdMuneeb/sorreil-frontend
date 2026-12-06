'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PackageStatus } from '@surreil/shared';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { StatusBadge } from '@/components/ui/status-badge';
import { getCustomerPackages } from '@/lib/api';
import { formatPackageTime, formatWeight } from '@/lib/format';
import { useDemoRequest } from '@/lib/use-demo-request';
import { customerWorkflow, openWorkflowInvoice, type WorkflowPackage } from '@/mocks/workflow';
import { PACKAGE_STATUS_LABELS } from '@surreil/shared';
import { toast } from 'sonner';

export const stages = {
  expected: 'Expected Packages',
  warehouse: 'At Warehouse',
  transit: 'In Transit',
  delivered: 'Delivered',
} as const;

export function packageStage(status: PackageStatus): keyof typeof stages {
  switch (status) {
    case 'PKG_REGISTERED':
      return 'expected';
    case 'RCVD_FL_WAREHOUSE':
    case 'INVOICE_ACTION_REQ':
    case 'MANIFEST_ASSIGNED':
    case 'PACKED_VERIFIED':
      return 'warehouse';
    case 'DELIVERED_COLLECTED':
      return 'delivered';
    default:
      return 'transit';
  }
}

async function loadPackages() {
  const shipments = await getCustomerPackages();
  return [...customerWorkflow(), ...shipments];
}

export function usePortalPackages() {
  return useDemoRequest(loadPackages);
}

type Row = Awaited<ReturnType<typeof loadPackages>>[number];
function declaredValue(row: Row) {
  return 'valueCents' in row
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: row.currency }).format(
        row.valueCents / 100,
      )
    : 'Unavailable';
}

function PackageDetails({ row }: { row: Row }) {
  const alert: WorkflowPackage | undefined = 'invoice' in row ? row : undefined;
  const details = [
    ['Reference', row.id],
    ['Tracking number', row.barcode],
    ['Vendor', row.merchant],
    ['Declared value', declaredValue(row)],
    [
      'Weight',
      formatWeight('measurements' in row && row.measurements ? row.measurements.grams : row.grams),
    ],
    ['Updated', formatPackageTime(row.updatedAt, 'America/Jamaica')],
    ...(alert
      ? [
          ['Description', alert.description],
          ['Quantity', String(alert.quantity)],
          ['Carrier', alert.carrier || 'Unspecified'],
          ['Notes', alert.notes || 'None'],
          ['Invoice selected', Math.ceil(alert.invoice.bytes / 1024) + ' KB (demo metadata)'],
        ]
      : []),
  ];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={'View details for ' + row.barcode}>
          Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogTitle>Package details</DialogTitle>
        <DialogDescription>{stages[packageStage(row.status)]}</DialogDescription>
        <dl className="grid gap-3 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="break-words text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {alert && (
          <>
            <Button
              variant="outline"
              onClick={() =>
                void openWorkflowInvoice(alert.id).catch((error: Error) =>
                  toast.error(error.message),
                )
              }
            >
              Download retailer invoice
            </Button>
            <h3 className="font-semibold text-navy">Tracking history</h3>
            <ol className="space-y-2 text-sm">
              {alert.events.map(({ status, location, at, by }, index) => (
                <li key={index}>
                  <strong>{PACKAGE_STATUS_LABELS[status]}</strong> / {location} /{' '}
                  {formatPackageTime(at, 'America/Jamaica')} / {by}
                </li>
              ))}
            </ol>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

const columns = [
  { id: 'id', label: 'Reference', cell: (row: Row) => row.id },
  { id: 'barcode', label: 'Tracking', cell: (row: Row) => row.barcode },
  { id: 'merchant', label: 'Vendor', cell: (row: Row) => row.merchant },
  { id: 'value', label: 'Declared value', cell: declaredValue },
  { id: 'weight', label: 'Weight', cell: (row: Row) => formatWeight(row.grams) },
  { id: 'status', label: 'Status', cell: (row: Row) => <StatusBadge status={row.status} /> },
  {
    id: 'date',
    label: 'Updated (Jamaica)',
    cell: (row: Row) => formatPackageTime(row.updatedAt, 'America/Jamaica'),
  },
  { id: 'actions', label: 'Actions', cell: (row: Row) => <PackageDetails row={row} /> },
];

export function CustomerPackages({
  expected = false,
  initialQuery = '',
}: {
  expected?: boolean;
  initialQuery?: string;
}) {
  const result = usePortalPackages();
  const [stage, setStage] = useState<keyof typeof stages | ''>(expected ? 'expected' : '');
  const [search, setSearch] = useState(initialQuery);
  const query = search.trim().toLowerCase();
  const rows =
    result.state === 'ready'
      ? result.data.filter(
          (row) =>
            (!stage || packageStage(row.status) === stage) &&
            [row.id, row.barcode, row.merchant].some((value) =>
              value.toLowerCase().includes(query),
            ),
        )
      : [];
  return (
    <section className="panel min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">My packages</h1>
        <Button asChild>
          <Link href="/customer/packages/new">Create pre-alert</Link>
        </Button>
      </div>
      <DataTable
        rows={rows}
        columns={columns}
        search={{ value: search, onChange: setSearch }}
        filter={{
          value: stage,
          onChange: setStage,
          options: (Object.keys(stages) as (keyof typeof stages)[]).map((value) => ({
            value,
            label: stages[value],
          })),
        }}
        loading={result.state === 'loading'}
        error={result.state === 'error' ? result.message : undefined}
      />
    </section>
  );
}
