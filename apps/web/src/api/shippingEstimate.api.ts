import { api } from "@/lib/api";
import { getCustomerToken } from "./auth.api";

export interface ShippingEstimate {
  id: string;
  packageId: string;
  preAlertId: string;
  customerName: string;
  mailboxId: string;
  product: string;
  retailer: string;
  trackingNumber: string;
  shippingMethod: "Air Freight" | "Sea Freight";
  receivedDate: string;

  origin: string;
  destination: string;

  weight: number;
  weightKg: number;

  length: number;
  width: number;
  height: number;

  volumetricWeight: number;
  chargeableWeight: number;

  rate: number;
  freight: number;
  handling: number;
  other: number;
  total: number;

  currency: "USD";
  status: "Estimated";
}

export async function getShippingEstimate(
  packageId: string
): Promise<ShippingEstimate | null> {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  try {
    return await api<ShippingEstimate>(
      `/customer/packages/${encodeURIComponent(packageId)}/estimate`,
      {
        token,
      }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}