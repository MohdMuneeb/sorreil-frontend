import { api } from "@/lib/api";
import { getCustomerToken } from "./auth.api";

import type { CustomerNotification } from "@/types/notification";

export const NOTIFICATION_EVENT =
  "sorreil:notifications-updated";

function requireToken() {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(NOTIFICATION_EVENT)
    );
  }
}

export async function listNotifications(
  customerId?: string
): Promise<CustomerNotification[]> {
  void customerId;

  return api<CustomerNotification[]>(
    "/customer/notifications",
    {
      token: requireToken(),
    }
  );
}

export async function getUnreadCount(
  customerId?: string
): Promise<number> {
  void customerId;

  return api<number>(
    "/customer/notifications/unread-count",
    {
      token: requireToken(),
    }
  );
}

export async function markNotificationAsRead(
  id: string,
  customerId?: string
): Promise<void> {
  void customerId;

  await api<void>(
    `/customer/notifications/${encodeURIComponent(id)}/read`,
    {
      method: "PATCH",
      token: requireToken(),
    }
  );

  notifyUpdate();
}

export async function markAllNotificationsAsRead(
  customerId?: string
): Promise<void> {
  void customerId;

  await api<void>(
    "/customer/notifications/read-all",
    {
      method: "PATCH",
      token: requireToken(),
    }
  );

  notifyUpdate();
}