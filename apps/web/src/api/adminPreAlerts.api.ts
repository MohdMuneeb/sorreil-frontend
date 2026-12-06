import { api, downloadAttachment } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type {
  AdminPreAlert,
  PreAlertReview,
} from "@/types/adminPreAlert";

export async function listAdminPreAlerts(): Promise<AdminPreAlert[]> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return api<AdminPreAlert[]>("/admin/pre-alerts", {
    token,
  });
}

export async function reviewAdminPreAlert(
  id: string,
  status: "Accepted" | "Correction Required",
  note = "",
  review?: PreAlertReview
): Promise<AdminPreAlert[]> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return api<AdminPreAlert[]>(
    `/admin/pre-alerts/${encodeURIComponent(id)}/review`,
    {
      method: "PATCH",
      token,
      body: {
        status,
        note: note.trim(),
        review,
      },
    }
  );
}
export async function downloadPreAlertInvoice(alert: AdminPreAlert) {
  const token = getAdminToken();
  if (!token) throw new Error("Please log in again.");
  if (!alert.invoiceUrl) throw new Error("Invoice attachment unavailable.");
  await downloadAttachment(alert.invoiceUrl, alert.invoice || "invoice", token);
}
