export interface CustomerNotification {
  id: string;
  customerId: string;
  packageId: string | null;
  preAlertId: string | null;
  title: string;
  message: string;
  product: string;
  shippingMethod: 'Air' | 'Sea' | null;
  weight: number;
  estimatedCharges: number;
  createdAt: string;
  read: boolean;
  eventKey?: string;
}