export type ShippingPreference = 'Air Freight' | 'Sea Freight';
export const PRE_ALERT_STATUSES = ['Pending Review', 'Awaiting Arrival', 'Correction Required', 'Received'] as const;
export type PreAlertStatus = typeof PRE_ALERT_STATUSES[number];
export interface PreAlert {
  id: string;
  product: string;
  retailer: string;
  trackingNumber: string;
  submittedDate: string;
  status: PreAlertStatus;
  shippingPreference?: ShippingPreference;
  correctionNote?: string;
  deliveryCodeRequired?: boolean;
  packageId?: string;
  carrier?: string;
  orderNumber?: string;
  notes?: string;
  items?: PreAlertItem[];
  invoice?: { name: string; url?: string };
}

export interface PreAlertItem { description: string; quantity: number; value: number }
export interface CreatePreAlertInput { retailer: string; carrier: string; trackingNumber: string; orderNumber: string; items: PreAlertItem[]; notes: string; invoice: File | { name: string }; deliveryCodeRequired?: boolean; shippingPreference: ShippingPreference }
