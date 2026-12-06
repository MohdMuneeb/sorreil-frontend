import { api } from "@/lib/api";
import { getAdminToken, getCustomerToken } from "./auth.api";

import type {
  PaymentTransaction,
  PaymentPreference,
  PackagePaymentSummary,
} from "@/types/payment";

export const PAYMENT_EVENT = "sorreil:payments-updated";

function requireAdminToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

function requireCustomerToken(token = getCustomerToken()) {
  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PAYMENT_EVENT));
  }
}

export async function listCustomerPayments(): Promise<PaymentTransaction[]> {

  return api<PaymentTransaction[]>(
    "/customer/payments",
    {
      token: requireCustomerToken(),
    }
  );
}

export async function listAdminPayments(): Promise<PaymentTransaction[]> {
  return api<PaymentTransaction[]>(
    "/admin/payments",
    {
      token: requireAdminToken(),
    }
  );
}

export async function getPackagePaymentSummary(
  packageId: string,
  customerToken?: string
): Promise<PackagePaymentSummary | null> {
  try {
    return await api<PackagePaymentSummary | null>(
      `/customer/packages/${encodeURIComponent(packageId)}/payment-summary`,
      {
        token: requireCustomerToken(customerToken),
      }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getAdminPackagePaymentSummary(
  packageId: string
): Promise<PackagePaymentSummary | null> {
  try {
    return await api<PackagePaymentSummary | null>(
      `/admin/packages/${encodeURIComponent(packageId)}/payment-summary`,
      {
        token: requireAdminToken(),
      }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}

export async function setPaymentPreference(
  packageId: string,
  preference: PaymentPreference,
  customerToken?: string
): Promise<PackagePaymentSummary | null> {
  const token = requireCustomerToken(customerToken);

  const summary = await api<PackagePaymentSummary>(
    `/customer/packages/${encodeURIComponent(packageId)}/payment-preference`,
    {
      method: "PUT",
      token,
      body: { preference },
    }
  );

  notifyUpdate();

  return summary;
}
