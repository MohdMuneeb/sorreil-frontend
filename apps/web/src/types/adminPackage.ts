export const packageStatuses = [
  'Received',
  'Processing',
  'Ready to Dispatch',
  'Manifest Assigned',
  'In Transit',
  'Arrived in Jamaica',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed'
] as const;

export type PackageStatus = typeof packageStatuses[number];

export interface AdminPackage {
  id: string;
  storageLocation?: string | null;
  handover?: { recipient: string; signedAt: string; method: "pickup" | "delivery"; fileId: string } | null;
  customer: string;
  mailbox: string;
  tracking: string;
  trackingId: string;
  item: string;
  weight: number;
  dimensions: string;
  method: 'Air' | 'Sea';
  receivedAt: string;
  status: PackageStatus;
  invoice: string;
  payment: string;
  location: 'Florida' | 'Jamaica' | 'Transit';
}