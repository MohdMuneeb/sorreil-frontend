import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";
import type { PaymentPolicy } from "@/types/payment";

function requireAdminToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function getPaymentPolicy(
  customerToken?: string
): Promise<PaymentPolicy> {
  const role = customerToken ? "customer" : "admin";

  return api<PaymentPolicy>(
    `/${role}/payment-policy`,
    {
      token: customerToken || requireAdminToken(),
    }
  );
}

export async function updatePaymentPolicy(
  input: Partial<PaymentPolicy>
): Promise<PaymentPolicy> {
  const policy = await api<PaymentPolicy>(
    "/admin/payment-policy",
    {
      method: "PATCH",
      token: requireAdminToken(),
      body: input,
    }
  );

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event("sorreil:payments-updated")
    );
  }

  return policy;
}