"use client";

import { usePackagePayment } from '@/hooks/usePackagePayment';
import { formatMoney } from '@/lib/paymentUtils';
import PaymentStatusBadge from './PaymentStatusBadge';

export default function PackagePaymentInfo({
  packageId,
  scope = 'customer',
}: {
  packageId: string;
  scope?: 'customer' | 'admin';
}) {

  const { summary, loading, error } =
    usePackagePayment(packageId, scope);

  if (loading) {
    return (
      <span className="text-xs text-gray-500">
        Loading...
      </span>
    );
  }

  if (error || !summary) {
    return (
      <span className="text-xs text-gray-500">
        Unavailable
      </span>
    );
  }

  return (
    <div className="space-y-1.5 text-xs">

      <PaymentStatusBadge status={summary.status} />

      {summary.finalAmount !== null && (
        <p className="font-medium text-[#0A1F44]">
          Invoice: {formatMoney(
            summary.finalAmount,
            summary.currency
          )}
        </p>
      )}

      <p className="text-green-700">
        Paid: {formatMoney(
          summary.paidAmount,
          summary.currency
        )}
      </p>

      <p className="text-gray-500">
        {summary.finalAmount === null
          ? 'Final invoice pending'
          : `Due: ${formatMoney(
              summary.outstandingAmount ?? 0,
              summary.currency
            )}`}
      </p>

      {summary.status === 'PAID' && (
        <p className="font-medium text-green-700">
          Payment completed
        </p>
      )}

    </div>
  );
}