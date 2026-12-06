import {
  healthResponseSchema,
  type HealthResponse,
  type PackageStatus,
} from "@surreil/shared";

import type { DemoPackage } from "@/mocks/fixtures";
import { getActiveCustomer } from "@/features/customer-access/demoStore";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api/v1"
).replace(/\/+$/, "");

export async function getHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(`${API_URL}/health`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    return healthResponseSchema.parse(await res.json());
  } catch {
    return null;
  }
}

let mockReady: Promise<unknown> | undefined;

async function demoRequest<T>(
  endpoint: string,
  options: RequestInit
): Promise<T> {
  mockReady ??= import("@/mocks/browser")
    .then(({ worker }) =>
      worker.start({ onUnhandledRequest: "bypass" })
    )
    .catch((error: unknown) => {
      mockReady = undefined;
      throw error;
    });

  await mockReady;

  const response = await fetch(
    "/api/demo/" + endpoint,
    options
  );

  const result:
    | { data: T }
    | { error: { message: string } } =
    await response.json();

  if ("error" in result) {
    throw new Error(result.error.message);
  }

  if (!response.ok) {
    throw new Error("The demo request failed.");
  }

  return result.data;
}

export async function getCustomerPackages() {
  const profile = getActiveCustomer();

  if (!profile) {
    throw new Error("Log in to view your packages.");
  }

  const { customerPackages } = await import("@/mocks/service");

  if (getActiveCustomer()?.id !== profile.id) {
    throw new Error("Your demo session changed.");
  }

  return customerPackages(profile.id);
}

export function getAdminPackages(
  id: string,
  search: string,
  status: PackageStatus | "",
  signal?: AbortSignal
) {
  return demoRequest<DemoPackage[]>(
    "admin/packages?" +
      new URLSearchParams({ search, status }),
    {
      headers: { "x-demo-staff": id },
      signal,
    }
  );
}

export function scanPackage(
  id: string,
  barcode: string
) {
  return demoRequest<DemoPackage>(
    "admin/scan?" + new URLSearchParams({ barcode }),
    {
      headers: { "x-demo-staff": id },
    }
  );
}

export function previewBulkPackages(
  id: string,
  ids: string[]
) {
  return demoRequest<{ count: number }>(
    "admin/bulk",
    {
      method: "POST",
      headers: {
        "x-demo-staff": id,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ids),
    }
  );
}

let onUnauthorized: ((token: string) => void) | undefined;

export function setUnauthorizedHandler(handler: (token: string) => void) {
  onUnauthorized = handler;
}

export async function api<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
  } = {}
): Promise<T> {
  const { method, body, token } = options;

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method: method ?? "GET",
      cache: "no-store",
      headers: {
        ...(body !== undefined && {
          "Content-Type": "application/json",
        }),
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
      },
      body:
        body === undefined
          ? undefined
          : JSON.stringify(body),
    }
  );

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized?.(token);

    const payload: unknown = await response.json().catch(() => null);
    const error = typeof payload === "object" && payload !== null ? payload : {};
    const message = "message" in error && typeof error.message === "string"
      ? error.message
      : response.status === 403 ? "You do not have permission to perform this action." : "Request failed.";

    throw Object.assign(
      new Error(message),
      {
        status: response.status,
        issues: "issues" in error ? error.issues : undefined,
      }
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
export async function downloadAttachment(path: string, fileName: string, token: string) {
  const base = new URL(API_URL + "/");
  const url = new URL(path, base.origin);
  const sameOrigin = url.origin === base.origin;
  if (url.username || url.password || !sameOrigin) {
    throw new Error("Invalid attachment URL.");
  }

  const response = await fetch(url, {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    headers: { Authorization: "Bearer " + token },
  });
  if (response.status === 401) onUnauthorized?.(token);
  if (!response.ok) throw new Error("Unable to download attachment.");

  const file = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = file;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(file), 1000);
}
