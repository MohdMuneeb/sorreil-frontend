export type PackageFilter = 'all' | 'usa' | 'transit' | 'jamaica' | 'action' | 'completed' | 'ready' | 'delivery';
export interface CustomerPackage {
  id: string;
  preAlertId?: string;
  dimensions?: string;
  quantity?: number;
  receivedDate?: string;
  customerName?: string;
  mailboxId?: string;
  purchaseValue?: number;
  origin?: string;
  destination?: string;
  documents?: { name: string; url?: string }[];
  retailerTracking?: string; product: string; retailer: string; trackingNumber: string;
  method: 'Air Freight' | 'Sea Freight'; weight: number; status: string;
  stage: Exclude<PackageFilter, 'all' | 'action'>; actionRequired: boolean;
  charges: number; chargeType: 'Estimated' | 'Final invoice' | 'Paid'; invoiceId?: string; collectedDate?: string;
}
export interface PackageSummary { total: number; atUsaWarehouse: number; inTransit: number; actionRequired: number; }
export interface CustomerPackagesResponse { items: CustomerPackage[]; summary: PackageSummary; }
