import { PACKAGE_STATUS_LABELS, type PackageStatus } from '@surreil/shared';
import { Badge } from './badge';

const variants = {
  INVOICE_ACTION_REQ: 'warning',
  CUSTOMS_CLEARING: 'warning',
  BILLING_PENDING_APPROVAL: 'warning',
  READY_FOR_FULFILLMENT: 'success',
  DELIVERED_COLLECTED: 'success',
  PKG_REGISTERED: 'neutral',
} satisfies Partial<Record<PackageStatus, 'warning' | 'success' | 'neutral'>>;

const statusVariants: Partial<Record<PackageStatus, (typeof variants)[keyof typeof variants]>> =
  variants;

export function StatusBadge({ status }: { status: PackageStatus }) {
  return <Badge variant={statusVariants[status] ?? 'info'}>{PACKAGE_STATUS_LABELS[status]}</Badge>;
}
