import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";
import type { AdminPreAlert } from "@/types/adminPreAlert";

export type ArrivalStatus =
  | "Expected Today"
  | "Awaiting Arrival"
  | "Overdue";

export function floridaDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function acceptedDay(row: AdminPreAlert) {
  return row.acceptedAt
    ? floridaDay(new Date(row.acceptedAt))
    : undefined;
}

export function waitingDays(row: AdminPreAlert) {
  const day = acceptedDay(row);

  return day
    ? Math.max(
        0,
        Math.floor(
          (Date.parse(floridaDay()) - Date.parse(day)) / 86400000
        )
      )
    : undefined;
}

export function arrivalStatus(
  row: AdminPreAlert
): ArrivalStatus {
  if (row.expectedArrival === floridaDay()) {
    return "Expected Today";
  }

  if (
    row.expectedArrival &&
    row.expectedArrival < floridaDay()
  ) {
    return "Overdue";
  }

  return "Awaiting Arrival";
}

export async function listUpcomingParcels(): Promise<AdminPreAlert[]> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return api<AdminPreAlert[]>(
    "/admin/pre-alerts/upcoming",
    { token }
  );
}