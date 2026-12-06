"use client";

import type { PaymentStatus } from '@/types/payment';

const config: Record<
  PaymentStatus,
  { label: string; color: string }
> = {
  NOT_DUE: {
    label: 'Not Due',
    color: 'bg-gray-100 text-gray-700',
  },
  ADVANCE_RECEIVED: {
    label: 'Advance Received',
    color: 'bg-blue-100 text-blue-700',
  },
  UNPAID: {
    label: 'Unpaid',
    color: 'bg-red-100 text-red-700',
  },
  PARTIALLY_PAID: {
    label: 'Partially Paid',
    color: 'bg-amber-100 text-amber-800',
  },
  PAID: {
    label: 'Paid',
    color: 'bg-green-100 text-green-700',
  },
  REFUNDED: {
    label: 'Refunded',
    color: 'bg-purple-100 text-purple-700',
  },
};

export default function PaymentStatusBadge({
  status,
}: {
  status: PaymentStatus;
}) {
  const item = config[status];

  return (
    <span
      className={`inline-flex whitespace-nowrap
        rounded-full px-2.5 py-1 text-xs
        font-semibold ${item.color}`}
    >
      {item.label}
    </span>
  );
}