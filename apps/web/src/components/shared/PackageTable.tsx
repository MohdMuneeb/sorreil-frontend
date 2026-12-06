import { DEFAULT_BRANCHES } from '@surreil/shared';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatPackageTime, formatWeight } from '@/lib/format';
import type { DemoPackage } from '@/mocks/fixtures';

export const packageColumns = [
  {
    id: 'barcode',
    label: 'Tracking',
    cell: (row: DemoPackage) => (
      <span className="whitespace-nowrap font-semibold text-navy">{row.barcode}</span>
    ),
  },
  { id: 'merchant', label: 'Store', cell: (row: DemoPackage) => row.merchant },
  {
    id: 'branch',
    label: 'Branch',
    cell: (row: DemoPackage) => DEFAULT_BRANCHES.find((branch) => branch.code === row.branch)?.name,
  },
  {
    id: 'status',
    label: 'Status',
    cell: (row: DemoPackage) => <StatusBadge status={row.status} />,
  },
  {
    id: 'weight',
    label: 'Weight',
    cell: (row: DemoPackage) => (
      <span className="whitespace-nowrap">{formatWeight(row.grams)}</span>
    ),
  },
];

export function updatedColumn(timeZone: 'America/New_York' | 'America/Jamaica') {
  return {
    id: 'updated',
    label: timeZone === 'America/New_York' ? 'Updated (New York)' : 'Updated (Jamaica)',
    cell: (row: DemoPackage) => (
      <time className="whitespace-nowrap" dateTime={row.updatedAt}>
        {formatPackageTime(row.updatedAt, timeZone)}
      </time>
    ),
  };
}
