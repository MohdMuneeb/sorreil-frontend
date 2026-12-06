import { api, downloadAttachment } from "@/lib/api";
import { getCustomerToken } from "./auth.api";

import type {
  CustomerPackage,
  CustomerPackagesResponse,
} from "@/types/package";

function requireToken() {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

export async function listCustomerPackages(): Promise<CustomerPackagesResponse> {
  return api<CustomerPackagesResponse>(
    "/customer/packages",
    {
      token: requireToken(),
    }
  );
}

export async function getCustomerPackage(
  id: string
): Promise<CustomerPackage | null> {
  try {
    return await api<CustomerPackage>(
      `/customer/packages/${encodeURIComponent(id)}`,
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
export function downloadCustomerPackageDocument(url: string, name: string) {
  return downloadAttachment(url, name, requireToken());
}
