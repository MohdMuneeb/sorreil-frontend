import { api } from "@/lib/api";
import { getAdminToken, getCustomerToken } from "./auth.api";

import type { UserRole } from "@/types/auth";
import type { PreAlert } from "@/types/preAlert";

export interface DeliveryCode {
  preAlertId: string;
  required: true;
  code: string | null;
  updatedAt: string | null;
}

function requireToken(
  role: UserRole,
  customerToken?: string
) {
  const token =
    role === "admin"
      ? getAdminToken()
      : customerToken ?? getCustomerToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function listEligibleDeliveryPackages(
  customerToken?: string
): Promise<PreAlert[]> {
  return api<PreAlert[]>(
    "/customer/delivery-codes/eligible",
    {
      token: requireToken("customer", customerToken),
    }
  );
}

export async function getDeliveryCode(
  preAlertId: string,
  role: UserRole,
  customerToken?: string
): Promise<DeliveryCode | null> {
  return api<DeliveryCode | null>(
    "/" + role + "/pre-alerts/" + encodeURIComponent(preAlertId) + "/delivery-code",
    { token: requireToken(role, customerToken) },
  );
}

export async function saveDeliveryCode(
  preAlertId: string,
  code: string,
  customerToken?: string
): Promise<DeliveryCode> {
  const value = code.trim();

  if (!/^[0-9]{6}$/.test(value)) {
    throw new Error("Enter a valid 6-digit delivery code.");
  }

  return api<DeliveryCode>(
    `/customer/pre-alerts/${encodeURIComponent(preAlertId)}/delivery-code`,
    {
      method: "PUT",
      token: requireToken("customer", customerToken),
      body: {
        code: value,
      },
    }
  );
}

export function requireDeliveryCode(preAlertId: string) {
  return api<DeliveryCode>(
    "/customer/pre-alerts/" + encodeURIComponent(preAlertId) + "/delivery-code",
    { method: "PUT", token: requireToken("customer"), body: { required: true } },
  );
}

export async function clearDeliveryCode(
  preAlertId: string
): Promise<void> {
  await api<void>(
    `/admin/pre-alerts/${encodeURIComponent(preAlertId)}/delivery-code`,
    {
      method: "DELETE",
      token: requireToken("admin"),
    }
  );
}