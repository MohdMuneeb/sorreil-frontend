// The 15-stage package lifecycle from the client's specification.
// Use these codes everywhere; never type a status as a plain string.
export const PACKAGE_STATUSES = [
  'PKG_REGISTERED',
  'RCVD_FL_WAREHOUSE',
  'INVOICE_ACTION_REQ',
  'MANIFEST_ASSIGNED',
  'PACKED_VERIFIED',
  'DISPATCHED_FL',
  'ARRIVED_JM_PORT',
  'CUSTOMS_CLEARING',
  'RCVD_JM_SORTING',
  'BILLING_PENDING_APPROVAL',
  'INVOICE_POSTED',
  'DISPATCHED_TO_BRANCH',
  'RCVD_AT_BRANCH',
  'READY_FOR_FULFILLMENT',
  'DELIVERED_COLLECTED',
] as const;

export type PackageStatus = (typeof PACKAGE_STATUSES)[number];

// Text shown to customers for each status.
export const PACKAGE_STATUS_LABELS: Record<PackageStatus, string> = {
  PKG_REGISTERED: 'Package registered',
  RCVD_FL_WAREHOUSE: 'Received at Florida warehouse',
  INVOICE_ACTION_REQ: 'Invoice required',
  MANIFEST_ASSIGNED: 'Assigned to shipment',
  PACKED_VERIFIED: 'Packed and verified',
  DISPATCHED_FL: 'Dispatched from Florida',
  ARRIVED_JM_PORT: 'Arrived in Jamaica',
  CUSTOMS_CLEARING: 'Customs clearance',
  RCVD_JM_SORTING: 'At Jamaica sorting centre',
  BILLING_PENDING_APPROVAL: 'Billing in review',
  INVOICE_POSTED: 'Invoice ready',
  DISPATCHED_TO_BRANCH: 'On the way to your branch',
  RCVD_AT_BRANCH: 'At your branch',
  READY_FOR_FULFILLMENT: 'Ready for collection or delivery',
  DELIVERED_COLLECTED: 'Collected or delivered',
};
