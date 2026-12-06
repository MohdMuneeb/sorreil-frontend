import { PACKAGE_STATUS_LABELS } from '@surreil/shared';
import { hasPermission } from '@/lib/permissions';
import { packages, staffAccounts, type DemoPackage, type StaffSession } from './fixtures';

export class DemoError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 401 | 403 | 404,
  ) {
    super(message);
  }
}

function publicPackage({
  id,
  barcode,
  merchant,
  branch,
  status,
  grams,
  updatedAt,
}: DemoPackage): DemoPackage {
  return { id, barcode, merchant, branch, status, grams, updatedAt };
}

export function customerPackages(id: string): DemoPackage[] {
  return packages.filter((row) => row.customerId === id).map(publicPackage);
}

function staffSession(id: string | null): StaffSession {
  const session = staffAccounts.find((account) => account.id === id);
  if (!session) throw new DemoError('Sign in to a demo staff session.', 401);
  return session;
}

function scopedPackages(session: StaffSession) {
  return packages.filter(
    (row) =>
      session.scope === 'all' ||
      (session.scope === 'florida' ? row.inFlorida : row.branch === session.scope),
  );
}

export function adminPackages(id: string | null, search: string, status: string): DemoPackage[] {
  const session = staffSession(id);
  if (!hasPermission(session, 'demo.packages.view'))
    throw new DemoError('Package access denied.', 403);
  const query = search.trim().toLowerCase();
  return scopedPackages(session)
    .filter(
      (row) =>
        (!status || row.status === status) &&
        [row.id, row.barcode, row.merchant, row.branch, PACKAGE_STATUS_LABELS[row.status]].some(
          (value) => value.toLowerCase().includes(query),
        ),
    )
    .map(publicPackage);
}

export function lookupPackage(id: string | null, barcode: string): DemoPackage {
  const session = staffSession(id);
  if (!hasPermission(session, 'packages.receive') && !hasPermission(session, 'demo.sorting.scan')) {
    throw new DemoError('Scanner access denied.', 403);
  }
  const code = barcode.trim().toUpperCase();
  if (!code) throw new DemoError('Enter a barcode.', 400);
  const row = scopedPackages(session).find((pkg) => pkg.barcode === code);
  if (!row) throw new DemoError('Barcode not found in your assigned location.', 404);
  return publicPackage(row);
}

export function previewBulk(id: string | null, ids: string[]) {
  const session = staffSession(id);
  if (!hasPermission(session, 'demo.packages.bulk'))
    throw new DemoError('Bulk action access denied.', 403);
  const eligible = new Set(scopedPackages(session).map((row) => row.id));
  const unique = new Set(ids);
  if (!unique.size) throw new DemoError('Select at least one package.', 400);
  if ([...unique].some((value) => !eligible.has(value)))
    throw new DemoError('A selected package is outside your scope.', 403);
  return { count: unique.size };
}
