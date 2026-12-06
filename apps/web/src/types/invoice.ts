export type InvoiceStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'POSTED'
  | 'CANCELLED';

export type InvoicePaymentStatus =
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID';

export interface InvoiceCharges {
  freight: number;
  serviceDuty: number;
  processingFee: number;
  handlingFee: number;
  missingInvoiceFee: number;
  unknownPackageFee: number;
  storageFee: number;
  discount: number;
}

export interface InvoicePackage {
  packageId: string;
  trackingNumber: string;
  description: string;
  weightLb: number;
  weightKg: number;
  shippingMethod: 'Air' | 'Sea';
  charges: InvoiceCharges;
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  mailboxId: string;
  branch: string;

  packages: InvoicePackage[];

  currency: 'JMD';
  exchangeRate: number;

  subtotal: number;
  total: number;

  status: InvoiceStatus;
  demo: boolean;
  notes: string;

  createdAt: string;
  updatedAt: string;

  submittedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  postedAt?: string;
}

export interface CreateInvoiceInput {
  customerId: string;
  packageIds: string[];
  exchangeRate: number;
  packageCharges: Record<string, InvoiceCharges>;
  notes?: string;
}

export interface InvoicePaymentSummary {
  invoiceId: string;
  total: number;
  paidAmount: number;
  outstandingAmount: number;
  creditAmount: number;
  status: InvoicePaymentStatus;
}