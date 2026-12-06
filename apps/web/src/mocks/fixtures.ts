import { DEFAULT_BRANCHES, type BranchCode, type PackageStatus } from '@surreil/shared';
import type { Permission } from '@/lib/permissions';

export interface StaffSession {
  id: string;
  name: string;
  role: string;
  location: string;
  scope: BranchCode | 'florida' | 'all';
  permissions: readonly Permission[];
}

export const staffAccounts = [
  {
    id: 'warehouse',
    name: 'Alex Morgan',
    role: 'Florida Warehouse Staff',
    location: 'Florida warehouse',
    scope: 'florida',
    permissions: ['demo.packages.view', 'packages.receive', 'demo.manifests.view'],
  },
  {
    id: 'sorting',
    name: 'Reese Blake',
    role: 'Jamaica Sorting Staff',
    location: 'Jamaica sorting centre',
    scope: 'all',
    permissions: [
      'demo.packages.view',
      'demo.sorting.scan',
      'demo.jamaica.view',
      'demo.manifests.view',
    ],
  },
  {
    id: 'branch',
    name: 'Jamie Ford',
    role: 'Branch Staff',
    location: 'Kingston',
    scope: 'KGN',
    permissions: ['demo.packages.view', 'demo.branch.view'],
  },
  {
    id: 'cashier',
    name: 'Avery Stone',
    role: 'Cashier',
    location: 'Kingston',
    scope: 'KGN',
    permissions: ['demo.branch.view', 'demo.billing.view'],
  },
  {
    id: 'manager',
    name: 'Casey Shaw',
    role: 'Branch Manager',
    location: 'Montego Bay',
    scope: 'MBJ',
    permissions: [
      'demo.packages.view',
      'demo.packages.bulk',
      'demo.branch.view',
      'demo.billing.view',
      'demo.customers.view',
    ],
  },
  {
    id: 'logistics',
    name: 'Drew Ellis',
    role: 'Logistics Manager',
    location: 'Jamaica operations',
    scope: 'all',
    permissions: [
      'demo.packages.view',
      'demo.packages.bulk',
      'demo.manifests.view',
      'demo.jamaica.view',
      'demo.branch.view',
    ],
  },
  {
    id: 'courier',
    name: 'Robin Page',
    role: 'Courier Driver',
    location: 'Kingston',
    scope: 'KGN',
    permissions: ['demo.branch.view'],
  },
  {
    id: 'admin',
    name: 'Jordan Brooks',
    role: 'Super Admin',
    location: 'All branches',
    scope: 'all',
    permissions: [
      'demo.packages.view',
      'packages.receive',
      'demo.packages.bulk',
      'demo.manifests.view',
      'demo.jamaica.view',
      'demo.branch.view',
      'demo.billing.view',
      'demo.customers.view',
      'demo.settings.view',
      'demo.sorting.scan',
    ],
  },
] satisfies StaffSession[];

export const customerAccounts = [
  {
    id: 'casey',
    name: 'Casey Bennett',
    mailbox: 'SURE-KGN-AIR0001',
    branch: DEFAULT_BRANCHES[0].name,
  },
  {
    id: 'morgan',
    name: 'Morgan Campbell',
    mailbox: 'SURE-MBJ-SEA0002',
    branch: DEFAULT_BRANCHES[1].name,
  },
];

export interface DemoPackage {
  id: string;
  barcode: string;
  merchant: string;
  branch: BranchCode;
  status: PackageStatus;
  grams: number;
  updatedAt: string;
}

const merchants = ['Amazon', 'Target', 'Best Buy', 'Etsy', 'Walmart', 'Nike'];
const statuses: PackageStatus[] = [
  'RCVD_FL_WAREHOUSE',
  'READY_FOR_FULFILLMENT',
  'INVOICE_ACTION_REQ',
  'RCVD_FL_WAREHOUSE',
  'DISPATCHED_FL',
  'RCVD_AT_BRANCH',
];

export const packages = Array.from(
  { length: 24 },
  (_, index): DemoPackage & { customerId: string; inFlorida: boolean } => {
    const customer = index % 2;
    const status = statuses[index % statuses.length];
    return {
      id: 'PKG-2026-' + String(index + 1).padStart(6, '0'),
      barcode: 'SRL-' + (100234 + index),
      customerId: customerAccounts[customer].id,
      merchant: merchants[index % merchants.length],
      branch: DEFAULT_BRANCHES[customer].code,
      status,
      inFlorida: status === 'RCVD_FL_WAREHOUSE' || status === 'INVOICE_ACTION_REQ',
      grams: 5443 + index * 111,
      updatedAt: new Date(Date.UTC(2026, 10, 23, 17, index)).toISOString(),
    };
  },
);
