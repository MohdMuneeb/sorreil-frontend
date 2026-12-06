import * as XLSX from "xlsx";

import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";
import type { Manifest } from "@/types/manifest";

export const manifestColumns = [
  "id",
  "TrackingNumber",
  "Prefix",
  "FirstName",
  "LastName",
  "TRN",
  "Description",
  "Weight",
  "Shipper",
  "HouseNumber",
  "Type",
  "DateArrived",
  "PackageStatus",
  "Cost",
  "Location",
] as const;

type ManifestRow = Record<
  (typeof manifestColumns)[number],
  string | number | null
>;

export async function getManifestRows(
  manifest: Manifest
): Promise<ManifestRow[]> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return api<ManifestRow[]>(
    `/admin/manifests/${encodeURIComponent(manifest.id)}/export`,
    { token }
  );
}

export async function downloadManifest(manifest: Manifest) {
  const rows = await getManifestRows(manifest);

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: [...manifestColumns],
  });

  worksheet["!cols"] = [
    { wch: 42 },
    { wch: 25 },
    { wch: 20 },
    { wch: 18 },
    { wch: 18 },
    { wch: 15 },
    { wch: 35 },
    { wch: 10 },
    { wch: 20 },
    { wch: 22 },
    { wch: 12 },
    { wch: 15 },
    { wch: 30 },
    { wch: 12 },
    { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Manifest"
  );

  XLSX.writeFile(
    workbook,
    `Sorreil-Manifest-${manifest.id}.xlsx`
  );
}