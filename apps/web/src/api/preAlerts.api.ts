import { encodeAttachment } from "@/lib/attachment";
import { api, downloadAttachment } from "@/lib/api";
import { getCustomerToken } from "./auth.api";

import type {
  PreAlert,
  CreatePreAlertInput,
} from "@/types/preAlert";

function requireToken() {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

export async function listPreAlerts(): Promise<PreAlert[]> {
  return api<PreAlert[]>(
    "/customer/pre-alerts",
    {
      token: requireToken(),
    }
  );
}

export function getPreAlert(id: string) {
  return api<PreAlert>("/customer/pre-alerts/" + encodeURIComponent(id), { token: requireToken() });
}

export function downloadPreAlertInvoice(invoice: { name: string; url?: string }) {
  if (!invoice.url) throw new Error("Invoice attachment unavailable.");
  return downloadAttachment(invoice.url, invoice.name, requireToken());
}

async function preAlertBody(input: CreatePreAlertInput) {
  const { invoice, trackingNumber, ...fields } = input;
  return {
    ...fields,
    trackingNumber: trackingNumber.trim(),
    invoice: invoice instanceof File ? await encodeAttachment(invoice) : invoice,
  };
}

export async function createPreAlert(
  input: CreatePreAlertInput
): Promise<PreAlert> {
  return api<PreAlert>(
    "/customer/pre-alerts",
    {
      method: "POST",
      token: requireToken(),
      body: await preAlertBody(input),
    }
  );
}

export async function resubmitPreAlert(
  id: string,
  input: CreatePreAlertInput
): Promise<PreAlert> {
  return api<PreAlert>(
    `/customer/pre-alerts/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      token: requireToken(),
      body: await preAlertBody(input),
    }
  );
}