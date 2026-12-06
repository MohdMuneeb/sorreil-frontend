"use client";

import { toast } from "sonner";


import { useEffect, useRef, useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import Link from "next/link";
import PortalNavLink from "@/components/shared/PortalNavLink";
import {
  Bell,
  ChevronRight,
  Package,
  PackageCheck,
  CheckCheck,
  X,
} from "lucide-react";

import {
  AUTH_EVENT,
  getCurrentCustomer,
  logout,
} from "@/api/auth.api";

import {
  listNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  NOTIFICATION_EVENT,
} from "@/api/notifications.api";
import { useRouter } from "next/navigation";

import {
  getCustomerProfile,
  PROFILE_EVENT,
} from '@/api/customerProfile.api';
import type { CustomerNotification } from "@/types/notification";

export default function CustomerHeader({
  title,
}: {
  title: string;
}) {
  const [notificationError, setNotificationError] = useState("");
  const [open, setOpen] = useState(false);

  const [notifications, setNotifications] = useState<
    CustomerNotification[]
  >([]);

  const router = useRouter();

  const { data: profile } = useApiResource(getCustomerProfile, PROFILE_EVENT);
  const { data: registeredCustomer } = useApiResource(getCurrentCustomer, AUTH_EVENT);

  const customerName =
    profile?.accountType === "Business"
      ? registeredCustomer?.businessName ||
      `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`
      : `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`;

  const initials = customerName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name[0])
    .join("")
    .toUpperCase();

  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    item => !item.read
  ).length;

  useEffect(() => {
    let active = true;
    let request = 0;
    async function refresh() {
      const current = ++request;
      try {
        const rows = await listNotifications();
        if (active && current === request) {
          setNotifications(rows);
          setNotificationError("");
        }
      } catch (error) {
        if (active && current === request) {
          setNotifications([]);
          setNotificationError(error instanceof Error ? error.message : "Unable to load notifications.");
        }
      }
    }
    void refresh();
    window.addEventListener(NOTIFICATION_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(NOTIFICATION_EVENT, refresh);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="h-16 bg-white border-b border-[#E2E2E2] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">

      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2">

        <div className="flex lg:hidden w-8 h-8 rounded-[6px] bg-[#FF6A00] text-[#0A1F44] items-center justify-center shrink-0">
          <Package size={18} strokeWidth={2.2} />
        </div>

        <nav
          className="flex min-w-0 items-center gap-1"
          aria-label="Breadcrumb"
        >
          <PortalNavLink
            className="text-[#5D5F5F] hover:text-[#0A1F44] text-[13px] hidden sm:block truncate"
            href="/customer/dashboard"
          >
            Dashboard
          </PortalNavLink>

          <ChevronRight className="hidden sm:inline-block shrink-0 size-4 text-[#5D5F5F]" />

          <span
            className="text-[13px] font-medium text-[#0A1F44] truncate"
            aria-current="page"
          >
            {title}
          </span>
        </nav>
      </div>

      {/* Header Right */}
      <div className="flex shrink-0 items-center gap-2">

        {/* Notification Bell */}
        <div ref={notificationRef} className="relative">

          <button
            type="button"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={open}
            onClick={() => setOpen(value => !value)}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[#E2E2E2] bg-white text-[#1A1C1C] hover:bg-[#F8F8F8]"
          >
            <Bell className="size-5" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#FF6A00] text-[#0A1F44] text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {open && (
            <section
              aria-label="Customer notifications"
              className="fixed top-[70px] left-3 right-3 sm:absolute sm:top-12 sm:left-auto sm:right-0 sm:w-[380px] bg-white border border-[#E2E2E2] rounded-xl shadow-xl overflow-hidden z-50"
            >

              {/* Dropdown Header */}
              <div className="flex items-center justify-between gap-3 p-4 border-b border-[#E2E2E2]">

                <div>
                  <h3 className="font-bold text-[15px] text-[#0A1F44]">
                    Notifications
                  </h3>

                  <p className="text-xs text-[#5D5F5F] mt-1">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-md hover:bg-[#F2F2F2]"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Mark All Read */}
              {unreadCount > 0 && (
                <div className="flex justify-end px-4 py-2 border-b border-[#E2E2E2]">
                  <button
                    type="button"
                    onClick={() => void markAllNotificationsAsRead().catch(() => setNotificationError("Unable to mark notifications as read."))}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0A1F44] hover:text-[#FF6A00]"
                  >
                    <CheckCheck size={15} />
                    Mark all as read
                  </button>
                </div>
              )}

              {notificationError && <p className="px-4 py-2 text-xs" role="alert">{notificationError}</p>}
              {/* Notification List */}
              <div className="max-h-[min(420px,65vh)] overflow-y-auto">

                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center text-center p-8">

                    <div className="w-12 h-12 rounded-full bg-[#F2F2F2] flex items-center justify-center mb-3">
                      <Bell size={22} className="text-[#5D5F5F]" />
                    </div>

                    <h4 className="font-semibold text-sm text-[#0A1F44]">
                      No notifications yet
                    </h4>

                    <p className="text-xs text-[#5D5F5F] mt-1">
                      Package updates will appear here.
                    </p>

                  </div>
                ) : (
                  notifications.map(item => (
                    <div
                      key={item.id}
                      className={`p-4 border-b border-[#E2E2E2] ${item.read ? "bg-white" : "bg-[#F5F7FC]"
                        }`}
                    >
                      <div className="flex items-start gap-3">

                        <div className="w-9 h-9 shrink-0 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                          <PackageCheck size={19} />
                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex items-start justify-between gap-2">

                            <h4 className="text-[13px] font-bold text-[#0A1F44]">
                              {item.title}
                            </h4>

                            {!item.read && (
                              <span className="w-2 h-2 shrink-0 rounded-full bg-[#FF6A00] mt-1.5" />
                            )}

                          </div>

                          <p className="text-xs text-[#5D5F5F] leading-5 mt-1">
                            {item.message}
                          </p>

                          {/* Package Summary */}
                          {item.packageId && (
                          <div className="mt-3 p-2.5 rounded-md border border-[#E2E2E2] bg-white space-y-1.5 text-xs">

                            <div className="flex justify-between gap-2">
                              <span className="text-[#5D5F5F]">
                                Product
                              </span>
                              <strong className="text-right break-words min-w-0">
                                {item.product}
                              </strong>
                            </div>

                            <div className="flex justify-between gap-2">
                              <span className="text-[#5D5F5F]">
                                Pre-alert
                              </span>
                              <strong>{item.preAlertId}</strong>
                            </div>

                            <div className="flex justify-between gap-2">
                              <span className="text-[#5D5F5F]">
                                Method
                              </span>
                              <strong>{item.shippingMethod} Freight</strong>
                            </div>

                            <div className="flex justify-between gap-2">
                              <span className="text-[#5D5F5F]">
                                Weight
                              </span>
                              <strong>{item.weight.toFixed(2)} LB</strong>
                            </div>

                            <div className="flex justify-between gap-2 border-t border-[#E2E2E2] pt-2">
                              <span className="text-[#5D5F5F]">
                                Estimated Charges
                              </span>
                              <strong className="text-[#0A1F44]">
                                USD {item.estimatedCharges.toFixed(2)}
                              </strong>
                            </div>

                          </div>

                          )}
                          <div className="flex flex-wrap items-center justify-between gap-2 mt-3">

                            {item.packageId && <Link
                              href={`/customer/packages/${item.packageId}`}
                              onClick={() => {
                                void markNotificationAsRead(item.id).catch(() => setNotificationError("Unable to mark notification as read."));
                                setOpen(false);
                              }}
                              className="text-xs font-semibold text-[#0A1F44] hover:underline"
                            >
                              View Package Details →
                            </Link>}

                            {!item.read && (
                              <button
                                type="button"
                                onClick={() =>
                                  void markNotificationAsRead(item.id).catch(() => setNotificationError("Unable to mark notification as read."))
                                }
                                className="text-[11px] text-[#5D5F5F] hover:underline"
                              >
                                Mark as read
                              </button>
                            )}

                          </div>

                          <p className="text-[10px] text-[#5D5F5F] mt-2">
                            {new Date(item.createdAt).toLocaleString("en-GB")}
                          </p>

                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>

        {/* Customer Profile */}
        <button
          type="button"
          onClick={() => router.push('/customer/profile')}
          className="flex cursor-pointer items-center gap-2 pl-1 pr-2 py-1 rounded-[6px] border border-[#E2E2E2] bg-white hover:bg-[#F8F8F8]"
        >
          <span className="w-7 h-7 rounded-full bg-[#0A1F44] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            {initials}
          </span>

          <span className="hidden sm:block text-xs font-semibold text-[#1A1C1C] truncate">
            {customerName}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            void logout("customer").catch(() => toast.error("Signed out locally. The server sign-out request failed."));
            router.replace("/login");
          }}
          className="rounded-md border border-[#E2E2E2] px-3 py-2 text-xs font-semibold text-[#0A1F44] hover:bg-[#F2F2F2]"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
