import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";
import type { RegisteredCustomer } from "@/types/auth";
import type { Customer } from "@/types/customer";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}
export function listCustomers() {
  return api<Customer[]>("/admin/customers", { token: requireToken() });
}

export function getRegisteredCustomer(id: string) {
  return api<RegisteredCustomer>("/admin/customers/" + encodeURIComponent(id), { token: requireToken() });
}

export function updateCustomerStatus(id: string, status: RegisteredCustomer["status"]) {
  return api<RegisteredCustomer>("/admin/customers/" + encodeURIComponent(id) + "/status", {
    token: requireToken(), method: "PATCH", body: { status },
  });
}
