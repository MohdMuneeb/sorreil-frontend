import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type {
  Receipt,
  ReceiptInput,
  ShippingMethod,
} from "@/types/receiving";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function listReceipts(): Promise<Receipt[]> {
  return api<Receipt[]>("/admin/receipts", {
    token: requireToken(),
  });
}

export async function estimate(
  weight: number,
  length: number,
  width: number,
  height: number,
  method: ShippingMethod
) {
  return api<{
    volume: number;
    chargeable: number;
    rate: number;
    freight: number;
    handling: number;
    other: number;
    total: number;
  }>("/admin/receipts/estimate", {
    method: "POST",
    token: requireToken(),
    body: {
      weight,
      length,
      width,
      height,
      method,
    },
  });
}

export async function receiveParcel(
  id: string,
  input: ReceiptInput
): Promise<Receipt> {
  return api<Receipt>(
    `/admin/pre-alerts/${encodeURIComponent(id)}/receive`,
    {
      method: "POST",
      token: requireToken(),
      body: input,
    }
  );
}