"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import CustomerSidebar from "@/customer/components/CustomerSidebar";
import CustomerHeader from "@/customer/components/CustomerHeader";
import CustomerMobileNav from "@/customer/components/CustomerMobileNav";
import UpcomingFeatureDialog from "@/components/shared/UpcomingFeatureDialog";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [coming, setComing] = useState("");

  const titles: Record<string, string> = {
    mailbox: "My Smart Mailbox",
    dashboard: "Dashboard",
    "pre-alerts": "Pre-alerts",
    packages: "My Packages",
    invoices: "Invoices & Payments",
    payments: "Invoices & Payments",
    deliveries: "Deliveries & Pickups",
    "getting-started": "Getting Started",
    tracking: "Track Shipment",
    calculator: "Shipping Calculator",
    "how-to-shop": "How to Shop",
    profile: "My Profile",
    support: "Support",
  };

  const currentPage = pathname.split("/")[2];
  const title = titles[currentPage] || "Customer Portal";

  return (
    <div className="portal-theme flex min-h-dvh bg-[#F2F2F2] font-sans text-[#1A1C1C] antialiased">
      <CustomerSidebar onComingSoon={setComing} />

      <div className="flex min-w-0 flex-1 flex-col">
        <CustomerHeader title={title} />
        {children}
      </div>

      <CustomerMobileNav />

      <UpcomingFeatureDialog
        feature={coming}
        onClose={() => setComing("")}
      />
    </div>
  );
}