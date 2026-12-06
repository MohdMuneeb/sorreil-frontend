import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type {
  AdminDashboardData,
  DateRange,
} from "@/types/adminDashboard";

export async function getAdminDashboard(
  range: DateRange
): Promise<AdminDashboardData> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return api<AdminDashboardData>(
    `/admin/dashboard?range=${encodeURIComponent(range)}`,
    { token }
  );
}