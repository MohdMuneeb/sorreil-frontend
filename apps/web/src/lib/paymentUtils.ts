import type { PaymentStatus } from '@/types/payment';

export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

export function fromMinorUnits(amount: number): number {
  return amount / 100;
}

export function formatMoney(
  amount: number,
  currency: 'USD' | 'JMD' = 'USD'
): string {
  return `${currency} ${fromMinorUnits(amount).toFixed(2)}`;
}

export function calculatePaymentStatus(
  finalAmount: number | null,
  paidAmount: number
): PaymentStatus {
  if (finalAmount === null) {
    return paidAmount > 0
      ? 'ADVANCE_RECEIVED'
      : 'NOT_DUE';
  }

  if (paidAmount >= finalAmount) {
    return 'PAID';
  }

  if (paidAmount > 0) {
    return 'PARTIALLY_PAID';
  }

  return 'UNPAID';
}   