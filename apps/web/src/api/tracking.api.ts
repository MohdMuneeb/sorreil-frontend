import { api } from "@/lib/api";
import { getCustomerToken, getSession } from "./auth.api";

import type { CustomerPackage } from "@/types/package";

function requireToken() {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

export function getMailboxId(): string {
  return getSession("customer")?.mailboxId || "";
}

export const trackingStatuses = [
  "Received in USA",
  "In Transit",
  "Arrived in Jamaica",
  "Ready for Pickup",
  "Out for Delivery",
  "Completed",
] as const;

export type TrackingStatus =
  typeof trackingStatuses[number];

export interface TrackedParcel extends CustomerPackage {
  trackingStatus: TrackingStatus;
  location: string;
  progress: number;
}

export interface TrackingEvent {
  title: string;
  location: string;
  description: string;
  date?: string;
}

export interface ShipmentDetails extends TrackedParcel {
  mailboxId: string;
  origin: string;
  destination: string;
  estimatedArrival?: string;
  events: TrackingEvent[];
}

export async function trackShipments(
  query: string
): Promise<TrackedParcel[] | null> {
  try {
    return await api<TrackedParcel[] | null>(
      `/customer/tracking?q=${encodeURIComponent(query.trim())}`,
      {
        token: requireToken(),
      }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getShipmentDetails(
  trackingNumber: string
): Promise<ShipmentDetails | null> {
  try {
    return await api<ShipmentDetails | null>(
      `/customer/tracking/${encodeURIComponent(trackingNumber.trim())}`,
      {
        token: requireToken(),
      }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}