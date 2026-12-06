import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type { AdminPackage } from "@/types/adminPackage";

import type {
  Invoice,
  InvoiceCharges,
  CreateInvoiceInput,
  InvoicePaymentSummary,
} from "@/types/invoice";

export const INVOICE_EVENT = "sorreil:invoices-updated";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(INVOICE_EVENT));
  }
}

export const chargeLabels: Record<keyof InvoiceCharges, string> = {
  freight: "Freight Charges",
  serviceDuty: "Service Duty",
  processingFee: "Processing Fee",
  handlingFee: "Handling Fee",
  missingInvoiceFee: "Missing Invoice Fee",
  unknownPackageFee: "Unknown Package Fee",
  storageFee: "Storage Fee",
  discount: "Discount",
};

export type BillingCandidate = AdminPackage & {
  customerId: string;
  branch: string;
  declaredValue: number;
  freightUSD: number;
  handlingUSD: number;
  approved: boolean;
};

export async function listInvoices(): Promise<Invoice[]> {
  return api<Invoice[]>("/admin/invoices", {
    token: requireToken(),
  });
}

export async function getInvoice(
  id: string
): Promise<Invoice | null> {
  try {
    return await api<Invoice>(
      `/admin/invoices/${encodeURIComponent(id)}`,
      { token: requireToken() }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getPostedInvoiceForPackage(
  packageId: string,
  customerToken: string
): Promise<Invoice | null> {
  return api<Invoice | null>(
    `/customer/packages/${encodeURIComponent(packageId)}/invoice`,
    { token: customerToken }
  );
}

export async function listCustomerInvoices(
  customerId: string,
  customerToken: string
): Promise<Invoice[]> {
  // Backend identifies the customer from the token.
  void customerId;

  return api<Invoice[]>("/customer/invoices", {
    token: customerToken,
  });
}

export function calculateSubtotal(charges: InvoiceCharges) {
  return (
    charges.freight +
    charges.serviceDuty +
    charges.processingFee +
    charges.handlingFee +
    charges.missingInvoiceFee +
    charges.unknownPackageFee +
    charges.storageFee
  );
}

export function calculateInvoiceTotal(charges: InvoiceCharges) {
  return calculateSubtotal(charges) - charges.discount;
}

export async function approvePackageForBilling(
  packageId: string
): Promise<void> {
  await api<void>(
    `/admin/packages/${encodeURIComponent(packageId)}/billing-approval`,
    {
      method: "POST",
      token: requireToken(),
    }
  );

  notifyUpdate();
}

export async function listBillingCandidates(): Promise<BillingCandidate[]> {
  return api<BillingCandidate[]>(
    "/admin/billing/candidates",
    { token: requireToken() }
  );
}

export async function listBillingEligiblePackages(): Promise<BillingCandidate[]> {
  return api<BillingCandidate[]>(
    "/admin/billing/eligible",
    { token: requireToken() }
  );
}

export async function createInvoice(
  input: CreateInvoiceInput
): Promise<Invoice> {
  const invoice = await api<Invoice>(
    "/admin/invoices",
    {
      method: "POST",
      token: requireToken(),
      body: input,
    }
  );

  notifyUpdate();

  return invoice;
}

export async function submitInvoice(
  id: string
): Promise<Invoice> {
  const invoice = await api<Invoice>(
    `/admin/invoices/${encodeURIComponent(id)}/submit`,
    {
      method: "POST",
      token: requireToken(),
    }
  );

  notifyUpdate();

  return invoice;
}

export async function approveAndPostInvoice(
  id: string
): Promise<Invoice> {
  const invoice = await api<Invoice>(
    `/admin/invoices/${encodeURIComponent(id)}/post`,
    {
      method: "POST",
      token: requireToken(),
    }
  );

  notifyUpdate();

  return invoice;
}

export async function cancelInvoice(
  id: string
): Promise<void> {
  await api<unknown>(
    `/admin/invoices/${encodeURIComponent(id)}/cancel`,
    {
      method: "POST",
      token: requireToken(),
    }
  );

  notifyUpdate();
}

export async function getInvoicePaymentSummary(
  invoice: Invoice,
  customerToken?: string
): Promise<InvoicePaymentSummary> {
  const role = customerToken ? "customer" : "admin";

  return api<InvoicePaymentSummary>(
    `/${role}/invoices/${encodeURIComponent(invoice.id)}/payment-summary`,
    {
      token: customerToken || requireToken(),
    }
  );
}

export async function getCustomerInvoice(
  id: string,
  customerToken: string
): Promise<Invoice | null> {
  try {
    return await api<Invoice>(
      `/customer/invoices/${encodeURIComponent(id)}`,
      { token: customerToken }
    );
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return null;
    }

    throw error;
  }
}