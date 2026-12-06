import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type {
  AdminPackage,
  PackageStatus,
} from "@/types/adminPackage";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function listAdminPackages(): Promise<AdminPackage[]> {
  return api<AdminPackage[]>("/admin/packages", {
    token: requireToken(),
  });
}

export async function getAdminPackage(
  id: string
): Promise<AdminPackage> {
  return api<AdminPackage>(
    `/admin/packages/${encodeURIComponent(id)}`,
    {
      token: requireToken(),
    }
  );
}

export async function getPackageStatus(
  id: string
): Promise<PackageStatus> {
  const pkg = await getAdminPackage(id);
  return pkg.status;
}

export type AdminPackageStatusUpdate = Extract<PackageStatus, "Processing" | "Ready to Dispatch" | "Ready for Pickup" | "Out for Delivery" | "Completed">;

export function setPackageStatus(id: string, status: AdminPackageStatusUpdate) {
  return api<AdminPackage>("/admin/packages/" + encodeURIComponent(id) + "/status", {
    method: "PATCH", token: requireToken(), body: { status },
  });
}

export async function setPackageStatuses(
  ids: string[],
  status: AdminPackageStatusUpdate
) {
  return Promise.all(ids.map(id => setPackageStatus(id, status)));
}

export async function markReadyToDispatch(
  packageId: string
): Promise<AdminPackage> {
  return api<AdminPackage>(
    `/admin/packages/${encodeURIComponent(packageId)}/ready`,
    {
      method: "POST",
      token: requireToken(),
    }
  );
}