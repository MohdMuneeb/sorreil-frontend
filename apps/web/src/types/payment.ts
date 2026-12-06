export type PaymentPreference =
  | 'PREPAID'
  | 'POSTPAID';

export type PaymentStatus =
  | 'NOT_DUE'
  | 'ADVANCE_RECEIVED'
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'REFUNDED';

export type TransactionStatus =
  | 'PENDING'
  | 'SUCCESSFUL'
  | 'FAILED'
  | 'CANCELLED';

export type PaymentMethod =
  | 'CARD'
  | 'BANK_TRANSFER'
  | 'CASH';

export type PaymentPurpose =
  | 'ADVANCE'
  | 'INVOICE';

export interface PaymentTransaction {
  id: string;
  customerId: string;
  packageId: string;
  invoiceId?: string;

  amount: number;
  currency: 'USD' | 'JMD';

  method: PaymentMethod;
  purpose: PaymentPurpose;
  status: TransactionStatus;

  reference: string;
  createdAt: string;
  confirmedAt?: string;
}

export interface PackagePaymentSummary {
  packageId: string;
  customerId: string;

  preference: PaymentPreference;

  estimatedAmount: number;
  finalAmount: number | null;
  paidAmount: number;
  outstandingAmount: number | null;
  creditAmount: number;

  currency: 'USD' | 'JMD';
  status: PaymentStatus;
}

export interface PaymentPolicy {
  allowAdvancePayment: boolean;
  allowPartialPayment: boolean;
  requirePaymentBeforeRelease: boolean;
}