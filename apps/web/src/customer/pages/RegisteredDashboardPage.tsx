"use client";

import { toast } from "sonner";

import { useApiResource } from "@/hooks/useApiResource";
import { useRouter } from "next/navigation";
import {
  Package,
  Warehouse,
  Plane,
  ReceiptText,
  LogOut,
  Copy,
} from "lucide-react";

import {
  getCurrentCustomer,
  logout,
} from "@/api/auth.api";

export default function RegisteredDashboardPage() {
  const router = useRouter();
  const { data: customer, error } = useApiResource(getCurrentCustomer);
  if (error) return <p role="alert">{error}</p>;
  if (customer === undefined) return <p role="status">Loading account...</p>;

  if (!customer) {
    return (
      <div className="p-8 text-center">
        <p>Customer account not found.</p>
        <button
          onClick={() => {
            void logout("customer").catch(() => toast.error("Signed out locally. The server sign-out request failed."));
            router.replace("/login");
          }}
          className="mt-4 rounded-lg bg-[#0A1F44] px-5 py-2 text-white"
        >
          Return to login
        </button>
      </div>
    );
  }

  const name =
    customer.accountType === "Business"
      ? customer.businessName
      : `${customer.firstName} ${customer.lastName}`;

  const cards = [
    { label: "My Packages", icon: Package },
    { label: "At USA Warehouse", icon: Warehouse },
    { label: "In Transit", icon: Plane },
    { label: "Pending Invoices", icon: ReceiptText },
  ];

  return (
    <div
      className="min-h-dvh bg-[#F2F2F2]"
      style={{ fontFamily: "Montserrat, sans-serif" }}
    >
      <header className="flex items-center justify-between gap-3 bg-[#0A1F44] px-5 py-4 text-white">

        <div>
          <h2 className="text-sm font-bold">
            SORREIL LOGISTICS
          </h2>
          <p className="text-xs text-white/70">
            Customer Portal
          </p>
        </div>

        <button
          onClick={() => {
            void logout("customer").catch(() => toast.error("Signed out locally. The server sign-out request failed."));
            router.replace("/login");
          }}
          className="flex items-center gap-2 rounded-md border border-white/30 px-3 py-2 text-xs"
        >
          <LogOut size={16} />
          Logout
        </button>

      </header>

      <main className="mx-auto max-w-[1200px] space-y-5 p-5 lg:p-8">

        <div>
          <h1 className="text-2xl font-bold text-[#0A1F44]">
            Welcome, {name}!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your {customer.accountType.toLowerCase()} account
            has been created successfully.
          </p>
        </div>

        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-xs leading-6 text-orange-900">
          Registration preview: Your account is saved.
          Shipment and billing features for newly registered
          accounts are pending customer-specific integration.
        </div>

        <div className="grid gap-4 lg:grid-cols-2">

          <section className="rounded-xl bg-[#0A1F44] p-6 text-white">
            <p className="text-xs font-bold text-[#FF6A00]">
              SMART MAILBOX
            </p>

            <p className="mt-5 text-sm">{name}</p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="break-all font-mono text-xl font-bold text-[#FF6A00]">
                {customer.mailboxId}
              </h2>

              <button
                aria-label="Copy mailbox ID"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(customer.mailboxId);
                  } catch {
                    window.alert("Please copy the mailbox ID manually.");
                  }
                }}
                className="rounded-md bg-white/10 p-2"
              >
                <Copy size={16} />
              </button>
            </div>

            <p className="mt-3 text-xs text-white/70">
              Use this identifier when shipping orders to your Smart Mailbox.
              Shipping address activation is pending integration.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-white p-6">
            <h2 className="font-bold text-[#0A1F44]">
              Account Information
            </h2>

            {[
              ["Account type", customer.accountType],
              ["Email", customer.email],
              ["Preferred branch", customer.branch],
              ["Account status", customer.status],
              ["Email verification", "Verified (Demo)"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-3 border-b pb-2 text-xs"
              >
                <span className="text-gray-500">{label}</span>
                <span className="break-all text-right font-semibold">
                  {value}
                </span>
              </div>
            ))}
          </section>

        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map(({ label, icon: Icon }) => (
            <div key={label} className="rounded-xl border bg-white p-5">
              <div className="flex justify-between gap-2 text-xs text-gray-500">
                {label}
                <Icon size={18} className="text-[#0A1F44]" />
              </div>

              <p className="mt-3 text-3xl font-bold text-[#0A1F44]">
                0
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="font-bold text-[#0A1F44]">
            Recent Packages
          </h2>

          <div className="py-10 text-center">
            <Package size={38} className="mx-auto text-gray-400" />

            <p className="mt-4 text-sm font-semibold">
              No packages yet
            </p>

            <p className="mt-2 text-xs text-gray-500">
              This is a newly registered customer account.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
}