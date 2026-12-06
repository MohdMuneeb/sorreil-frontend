"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

import {
  BellPlus,
  Calculator,
  ChevronRight,
  Copy,
  Package,
  PlaneTakeoff,
  Plus,
  ReceiptText,
  Store,
  Target,
  Warehouse,
  FilePenLine,
  CheckCircle2,
} from "lucide-react";
import { getCurrentCustomer, getCustomerToken, AUTH_EVENT } from "@/api/auth.api";

import { Button } from "@/components/portal-ui/button";


import { listPreAlerts } from "@/api/preAlerts.api";
import { listNotifications, NOTIFICATION_EVENT } from "@/api/notifications.api";
import { listCustomerPackages } from "@/api/packages.api";
import DeliveryCodeDialog from "@/customer/components/DeliveryCodeDialog";

import {
  listCustomerInvoices,
  getInvoicePaymentSummary,
  INVOICE_EVENT,
} from "@/api/invoices.api";

import { PAYMENT_EVENT } from "@/api/payments.api";

import {
  getCustomerProfile,
  PROFILE_EVENT,
} from "@/api/customerProfile.api";

import type { CustomerPackage } from "@/types/package";

import type {
  Invoice,
  InvoicePaymentSummary,
} from "@/types/invoice";

type InvoiceRow = {
  invoice: Invoice;
  payment: InvoicePaymentSummary;
};

type DashboardData = {
  packages: CustomerPackage[];
  preAlerts: Awaited<ReturnType<typeof listPreAlerts>>;
  notifications: Awaited<ReturnType<typeof listNotifications>>;
  invoices: InvoiceRow[];
};

const panel =
  "rounded-xl border border-[#E2E2E2] bg-white p-4 shadow-sm sm:p-5";

const linkStyle =
  "inline-flex items-center gap-0.5 text-xs font-semibold text-[#0A1F44] hover:text-[#C2510A]";

const payButton =
  "rounded-lg bg-[#FF6A00] px-3 py-2 text-xs font-semibold text-[#0A1F44] hover:bg-[#E05E00]";

const money = (amount: number) =>
  `JMD ${(amount / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function getLocation(pkg: CustomerPackage) {
  if (pkg.stage === "usa") return "Florida Warehouse";
  if (pkg.stage === "transit") return "In Transit";
  if (pkg.stage === "completed") return "Completed";

  return "Jamaica";
}

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-[15px] font-semibold text-[#0A1F44]">{title}</h2>
      {action}
    </div>
  );
}

function ViewLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link href={to} className={`${linkStyle} shrink-0`}>
      {children}
      <ChevronRight size={14} />
    </Link>
  );
}

export default function DashboardPage() {
  const [loadedProfile, setProfile] = useState<Awaited<ReturnType<typeof getCustomerProfile>>>();
  const [businessName, setBusinessName] = useState<string>();

  const [data, setData] = useState<DashboardData>({
    packages: [],
    preAlerts: [],
    notifications: [],
    invoices: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    async function refresh() {
      const currentRequest = ++requestId;

      try {
        const token = getCustomerToken();
        const [customer, registered] = await Promise.all([getCustomerProfile(), getCurrentCustomer()]);
        if (!registered || !token) throw new Error("Please log in again.");

        const [packageResponse, preAlerts, invoices] = await Promise.all([
          listCustomerPackages(),
          listPreAlerts(),
          listCustomerInvoices(registered.id, token),
        ]);
        const notifications = await listNotifications(registered.id);

        const invoiceRows = await Promise.all(
          invoices.map(async invoice => ({
            invoice,
            payment: await getInvoicePaymentSummary(
              invoice, token
            ),
          }))
        );

        if (!active || currentRequest !== requestId ||
            getCustomerToken() !== token) {
          return;
        }

        setProfile(customer);
        setBusinessName(registered.businessName);

        setData({
          packages: packageResponse.items,
          preAlerts,
          notifications,
          invoices: invoiceRows,
        });
        setError("");

      } catch (e) {
        if (active && currentRequest === requestId) {
          setError(
            e instanceof Error
              ? e.message
              : "Unable to load dashboard."
          );
        }
      } finally {
        if (active && currentRequest === requestId) {
          setLoading(false);
        }
      }
    }

    void refresh();

    const events = [
      "storage",
      "focus",
      NOTIFICATION_EVENT,
      AUTH_EVENT,
      INVOICE_EVENT,
      PAYMENT_EVENT,
      PROFILE_EVENT,
    ];

    const handleRefresh = () => {
      void refresh();
    };

    events.forEach(event =>
      window.addEventListener(event, handleRefresh)
    );

    return () => {
      active = false;

      events.forEach(event =>
        window.removeEventListener(event, handleRefresh)
      );
    };
  }, [retry]);

  if (!loadedProfile) return error ? <p role="alert">{error} <button type="button" onClick={() => setRetry(value => value + 1)}>Retry</button></p> : <p role="status">Loading dashboard...</p>;
  const profile = loadedProfile;
  const displayName =
    profile.accountType === "Business"
      ? businessName || profile.firstName
      : profile.firstName;

  const fullName =
    profile.accountType === "Business"
      ? businessName ||
      `${profile.firstName} ${profile.lastName}`
      : `${profile.firstName} ${profile.lastName}`;

  async function copyMailbox() {
    try {
      await navigator.clipboard.writeText(profile.mailboxId);
      setToast("Mailbox ID copied successfully!");
    } catch {
      setToast(`Please copy ${profile.mailboxId} manually.`);
    }
  }

  const packages = data.packages;

  const corrections = data.preAlerts.filter(
    p => p.status === "Correction Required"
  );

  const outstanding = data.invoices.filter(
    row => row.payment.outstandingAmount > 0
  );

  const totalOutstanding = outstanding.reduce(
    (sum, row) => sum + row.payment.outstandingAmount,
    0
  );

  const actionCount =
    corrections.length + outstanding.length;

  const stats = [
    {
      label: "My Packages",
      value: packages.length,
      icon: Package,
      path: "/customer/packages",
      tone: "bg-[#EDF0FF] text-[#0A1F44]",
    },
    {
      label: "At USA Warehouse",
      value: packages.filter(p => p.stage === "usa").length,
      icon: Warehouse,
      path: "/customer/packages?status=usa",
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "In Transit",
      value: packages.filter(p => p.stage === "transit").length,
      icon: PlaneTakeoff,
      path: "/customer/packages?status=transit",
      tone: "bg-orange-50 text-orange-700",
    },
    {
      label: "Ready for Collection",
      value: packages.filter(p => p.stage === "ready").length,
      icon: Store,
      path: "/customer/packages?status=ready",
      tone: "bg-green-50 text-green-700",
    },
  ];

  const quickActions = [
    {
      label: "Create Pre-alert",
      icon: BellPlus,
      path: "/customer/pre-alerts/create",
    },
    {
      label: "Estimate Cost",
      icon: Calculator,
      path: "/customer/calculator",
    },
    {
      label: "Track Package",
      icon: Target,
      path: "/customer/tracking",
    },
    {
      label: "View Invoices",
      icon: ReceiptText,
      path: "/customer/invoices",
    },
  ];

  const recentPackages = [...packages].reverse().slice(0, 5);

  const recentActivity = [
    ...data.notifications.map(item => ({
      id: item.id,
      title: item.title,
      description: item.message,
      date: item.createdAt,
      path: `/customer/packages/${item.packageId}`,
    })),

    ...data.invoices.map(({ invoice }) => ({
      id: invoice.id,
      title: "Invoice issued",
      description: invoice.id,
      date: invoice.postedAt || invoice.createdAt,
      path: "/customer/invoices",
    })),

    ...data.preAlerts.map(item => ({
      id: item.id,
      title: "Pre-alert submitted",
      description: `${item.id} — ${item.product}`,
      date: item.submittedDate,
      path: "/customer/pre-alerts",
    })),
  ]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 5);

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 bg-[#F2F2F2] p-4 pb-24 sm:p-5 lg:pb-6">

      {/* Welcome */}
      <header className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">
            Welcome, {displayName}!
          </h1>
          <p className="mt-0.5 text-[13px] text-gray-500">
            Here’s what’s happening with your shipments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/customer/how-to-shop" className={`${linkStyle} mr-1 min-h-10`}>
            How Surreil Works
          </Link>
          <DeliveryCodeDialog />
          <Link
            href="/customer/pre-alerts/create"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#FF6A00] px-4 text-[13px] font-semibold text-[#0A1F44] hover:bg-[#E05E00]"
          >
            <Plus size={16} />
            Create Pre-alert
          </Link>
        </div>
      </header>

      {toast && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-lg border border-green-200 bg-green-50 py-1 pl-3 pr-1 text-[13px] text-green-800">
          <span className="min-w-0 break-words">{toast}</span>
          <Button variant="ghost" className="h-8 text-xs" onClick={() => setToast("")}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Smart Mailbox and Quick Actions */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#17366E] p-4 text-white shadow-sm sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6A00]">
                Smart Mailbox
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  profile.status === "Active"
                    ? "bg-green-100 text-green-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {profile.status}
              </span>
            </div>
            <span className="text-xs text-gray-300">Florida, United States</span>
          </div>

          <div>
            <p className="text-[13px] text-gray-300">{fullName}</p>
            <p className="mt-0.5 break-all font-mono text-xl font-bold tracking-wide text-white sm:text-2xl">
              {profile.mailboxId}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={copyMailbox}
              className="h-10 gap-1.5 rounded-lg bg-[#FF6A00] text-[13px] font-semibold text-[#0A1F44] hover:bg-[#E05E00]"
            >
              <Copy size={15} />
              Copy Mailbox ID
            </Button>
            <Link
              href="/customer/mailbox"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-semibold hover:bg-white/20"
            >
              View & Copy USA Address
            </Link>
          </div>
        </div>

        <div className={`${panel} lg:col-span-5`}>
          <SectionHeader title="Quick Actions" />
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map(item => (
              <Link
                key={item.label}
                href={item.path}
                className="group flex flex-col items-start gap-2 rounded-lg border border-[#E2E2E2] p-3 text-xs font-semibold text-[#0A1F44] transition hover:border-[#FF6A00] hover:bg-[#FFF7F1]"
              >
                <span className="rounded-md bg-[#F2F4F8] p-2 group-hover:bg-[#FF6A00]">
                  <item.icon size={16} />
                </span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Loading / Error */}
      {loading ? (
        <div role="status" aria-label="Loading dashboard" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border bg-white" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <Button
            variant="outline"
            className="mt-3"
            onClick={() => {
              setLoading(true);
              setRetry(value => value + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* Package Summary */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(item => (
              <Link
                key={item.label}
                href={item.path}
                className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#E2E2E2] bg-white p-3.5 shadow-sm transition hover:border-[#FF6A00] hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-lg p-2 ${item.tone}`}>
                    <item.icon size={17} />
                  </span>
                  <p className="text-2xl font-bold text-[#0A1F44]">{item.value}</p>
                </div>
                <span className="text-xs font-medium text-gray-500">{item.label}</span>
              </Link>
            ))}
          </section>

          {/* Action Required */}
          <section className={panel}>
            <SectionHeader
              title="Action Required"
              action={
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800">
                  {actionCount} items
                </span>
              }
            />

            {actionCount === 0 ? (
              <div className="flex items-center gap-2.5 rounded-lg bg-green-50 p-3 text-[13px] text-green-800">
                <CheckCircle2 size={18} className="shrink-0" />
                You're all caught up. No pending actions.
              </div>
            ) : (
              <div className="divide-y rounded-lg border">
                {corrections.map(item => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="rounded-lg bg-orange-50 p-2 text-orange-700">
                        <FilePenLine size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#0A1F44]">
                          Your pre-alert needs an update
                        </p>
                        <p className="mt-0.5 break-words text-xs text-gray-500">
                          {item.id} — {item.product}
                        </p>
                      </div>
                    </div>
                    <ViewLink to="/customer/pre-alerts">Update Pre-alert</ViewLink>
                  </div>
                ))}

                {outstanding.map(({ invoice, payment }) => (
                  <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="rounded-lg bg-orange-50 p-2 text-orange-700">
                        <ReceiptText size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#0A1F44]">
                          Your invoice requires payment
                        </p>
                        <p className="mt-0.5 break-words text-xs text-gray-500">
                          {invoice.id} · {money(payment.outstandingAmount)}
                        </p>
                      </div>
                    </div>
                    <Link href="/customer/invoices" className={payButton}>
                      View Invoice
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Packages */}
          <section className={panel}>
            <SectionHeader
              title="Recent Packages"
              action={<ViewLink to="/customer/packages">View All Packages</ViewLink>}
            />

            {recentPackages.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed bg-[#FAFBFC] px-4 py-8 text-center">
                <span className="rounded-full bg-[#FFF0E5] p-3 text-[#FF6A00]">
                  <Package size={22} />
                </span>
                <p className="text-sm font-semibold text-[#0A1F44]">
                  No packages received yet
                </p>
                <p className="max-w-sm text-xs text-gray-500">
                  Your packages will appear here once received
                  at our Florida warehouse.
                </p>
                <Link
                  href="/customer/mailbox"
                  className="mt-1 rounded-lg bg-[#0A1F44] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D2F55]"
                >
                  View My USA Address
                </Link>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto rounded-lg border md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8F8F8] text-gray-500">
                      <tr>
                        {[
                          "Package / Item",
                          "Tracking Reference",
                          "Shipping Method",
                          "Current Location",
                          "Status",
                          "Next Action",
                        ].map(label => (
                          <th key={label} className="whitespace-nowrap px-3 py-2.5 font-semibold">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {recentPackages.map(pkg => (
                        <tr key={pkg.id} className="hover:bg-gray-50">
                          <td className="p-3">
                            <p className="font-semibold text-[#0A1F44]">{pkg.product}</p>
                            <p className="mt-0.5 text-gray-500">{pkg.retailer}</p>
                          </td>
                          <td className="p-3 font-mono">{pkg.trackingNumber}</td>
                          <td className="p-3">{pkg.method}</td>
                          <td className="p-3">{getLocation(pkg)}</td>
                          <td className="p-3">
                            <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 font-medium text-[#0A1F44]">
                              {pkg.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap p-3">
                            <ViewLink to={`/customer/packages/${pkg.id}`}>View Details</ViewLink>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-2 md:hidden">
                  {recentPackages.map(pkg => (
                    <div key={pkg.id} className="space-y-2 rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-words text-[13px] font-semibold text-[#0A1F44]">
                            {pkg.product}
                          </p>
                          <p className="text-xs text-gray-500">{pkg.retailer}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[11px] font-medium text-[#0A1F44]">
                          {pkg.status}
                        </span>
                      </div>
                      <p className="break-all font-mono text-xs text-gray-500">
                        {pkg.trackingNumber}
                      </p>
                      <p className="text-xs text-gray-600">
                        {pkg.method} · {getLocation(pkg)}
                      </p>
                      <Link
                        href={`/customer/packages/${pkg.id}`}
                        className="flex min-h-10 items-center justify-center rounded-lg border text-xs font-semibold text-[#0A1F44]"
                      >
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Activity and Invoices */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <section className={`${panel} lg:col-span-7`}>
              <SectionHeader title="Recent Activity" />

              {recentActivity.length === 0 ? (
                <p className="rounded-lg border border-dashed bg-[#FAFBFC] p-4 text-center text-[13px] text-gray-500">
                  No recent activity yet.
                </p>
              ) : (
                <ul className="divide-y">
                  {recentActivity.map(item => (
                    <li key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#FF6A00]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-[#0A1F44]">{item.title}</p>
                        <p className="mt-0.5 break-words text-xs text-gray-500">{item.description}</p>
                        <p className="mt-0.5 text-[11px] text-gray-400">
                          {new Date(item.date).toLocaleDateString("en-GB")}
                        </p>
                      </div>
                      <ViewLink to={item.path}>View</ViewLink>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={`${panel} lg:col-span-5`}>
              <SectionHeader
                title="Outstanding Invoices"
                action={<ViewLink to="/customer/invoices">View All</ViewLink>}
              />

              <div className="rounded-lg bg-[#F5F7FB] p-4">
                <p className="text-xs font-medium text-gray-500">Total Outstanding (JMD)</p>
                <p className="mt-1 break-words text-2xl font-bold text-[#0A1F44]">
                  {money(totalOutstanding)}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {outstanding.length} outstanding invoice(s)
                </p>
              </div>

              {outstanding.length === 0 ? (
                <p className="mt-3 rounded-lg bg-green-50 p-3 text-xs text-green-800">
                  No outstanding payments.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {outstanding.map(({ invoice, payment }) => (
                    <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                      <div className="min-w-0">
                        <p className="break-all text-xs font-semibold text-[#0A1F44]">{invoice.id}</p>
                        <p className="mt-0.5 text-[13px] text-gray-600">
                          {money(payment.outstandingAmount)}
                        </p>
                      </div>
                      <Link href="/customer/invoices" className={payButton}>
                        View Invoice
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}