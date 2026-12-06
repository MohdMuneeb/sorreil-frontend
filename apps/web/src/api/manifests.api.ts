import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";
import type { Manifest } from "@/types/manifest";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function listManifests(): Promise<Manifest[]> {
  return api<Manifest[]>("/admin/manifests", {
    token: requireToken(),
  });
}

export async function createManifest(
  method: "Air" | "Sea",
  packageIds?: string[]
): Promise<Manifest> {
  return api<Manifest>("/admin/manifests", {
    method: "POST",
    token: requireToken(),
    body: {
      method,
      packageIds,
    },
  });
}

export async function dispatchManifest(
  id: string
): Promise<Manifest> {
  return api<Manifest>(
    `/admin/manifests/${encodeURIComponent(id)}/dispatch`,
    {
      method: "POST",
      token: requireToken(),
    }
  );
}

export async function arriveManifest(
  id: string
): Promise<Manifest> {
  return api<Manifest>(
    `/admin/manifests/${encodeURIComponent(id)}/arrive`,
    {
      method: "POST",
      token: requireToken(),
    }
  );
}