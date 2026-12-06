export type ShippingMethod = 'Air' | 'Sea';
export interface ReceiptInput {
  weight: number; length: number; width: number; height: number;
  condition: string; notes: string; method: ShippingMethod;
  verified: boolean; approval: string; photoName: string;
  photo?: { name: string; contentType: string; dataBase64: string }; deliveryCode?: string; deliveryCodeVerified?: boolean;
}
export interface Receipt extends ReceiptInput {
  id: string; trackingId: string; preAlertId: string; customer: string;
  mailbox: string; tracking: string; receivedAt: string;
}
