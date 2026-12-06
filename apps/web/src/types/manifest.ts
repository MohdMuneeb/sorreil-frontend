export type ManifestStatus =
  | 'Draft'
  | 'Dispatched'
  | 'Arrived';

export interface Manifest {
  id: string;
  method: 'Air' | 'Sea';
  packageIds: string[];
  totalWeight: number;
  origin: string;
  destination: string;
  status: ManifestStatus;
  createdAt: string;
  dispatchedAt?: string;
  arrivedAt?: string;
}