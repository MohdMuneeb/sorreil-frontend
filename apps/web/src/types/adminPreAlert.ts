export type PreAlertStatus = 'Pending Review' | 'Accepted' | 'Correction Required' | 'Received';
export interface AdminPreAlert {
  id: string;
  customer: string;
  mailbox: string;
  retailer: string;
  tracking: string;
  item: string;
  value: string;
  invoice: string;
  invoiceUrl?: string;
  date: string;
  status: PreAlertStatus;
  account: 'Personal' | 'Business';
  correctionNote?: string;
  review?: PreAlertReview;
  email?: string;
  customerId?: string;
  destination?: string;
  carrier?: string;
  quantity?: number;
  estimatedWeight?: string;
  shippingMethod?: 'Air' | 'Sea';
  customerNotes?: string;
  invoiceSize?: string;
  orderNumber?: string;
  submittedTime?: string;
  acceptedAt?: string;
  expectedArrival?: string;
}

export interface PreAlertReview {
  staffNotes: string;
  checklist: boolean[];
  correctionReason?: string;
}
