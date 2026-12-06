"use client";


import { Package, Truck, CircleCheck } from "lucide-react";
import { formatMoney } from "@/lib/paymentUtils";

export interface CustomerSummaryData {
  totalPackages: number;
  activePackages: number;
  completedPackages: number;
  totalInvoiced: number;
  verifiedPayments: number;
  outstanding: number;
  advancePaymentsUSD: number;
}

interface Props {
  summary?: CustomerSummaryData;
  demo?: boolean;
}

const emptySummary: CustomerSummaryData = {
  totalPackages: 0,
  activePackages: 0,
  completedPackages: 0,
  totalInvoiced: 0,
  verifiedPayments: 0,
  outstanding: 0,
  advancePaymentsUSD: 0,
};

export default function CustomerDetailSummary({
  summary = emptySummary,
}: Props) {
  const packageCards = [
    {
      label: "Total Packages",
      value: summary.totalPackages,
      icon: Package,
      color: "text-[#0A1F44]",
      iconStyle: "bg-[#EDF0FF] text-[#041A3F]",
    },
    {
      label: "Active Packages",
      value: summary.activePackages,
      icon: Truck,
      color: "text-[#1D4ED8]",
      iconStyle: "bg-[#DBEAFE] text-[#1E3A8A]",
    },
    {
      label: "Delivered / Picked",
      value: summary.completedPackages,
      icon: CircleCheck,
      color: "text-[#15803D]",
      iconStyle: "bg-[#DCFCE7] text-[#14532D]",
    },
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">

      {packageCards.map(card => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="bg-white border border-[#E2E2E2] rounded-md p-3 flex flex-col justify-between gap-2"
          >
            <span className="font-semibold text-[12px] text-[#5D5F5F] truncate">
              {card.label}
            </span>

            <div className="flex items-center justify-between">
              <span
                className={`font-semibold text-[26px] tabular-nums ${card.color}`}
              >
                {card.value}
              </span>

              <span
                className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${card.iconStyle}`}
              >
                <Icon className="size-5 shrink-0" />
              </span>
            </div>
          </div>
        );
      })}

      {/* Total Invoiced */}
      <div className="bg-white border border-[#E2E2E2] rounded-md p-3 flex flex-col justify-between gap-1">

        <span className="font-semibold text-[12px] text-[#5D5F5F] truncate">
          Total Invoiced
        </span>

        <span className="font-semibold text-[15px] text-[#0A1F44] tabular-nums break-words">
          {formatMoney(summary.totalInvoiced, "JMD")}
        </span>

        <span className="text-[12px] text-[#5D5F5F]">
          Posted shipping invoices
        </span>

      </div>

      {/* Verified Payments */}
      <div className="bg-white border border-[#E2E2E2] rounded-md p-3 flex flex-col justify-between gap-1">

        <span className="font-semibold text-[12px] text-[#5D5F5F] truncate">
          Verified Payments
        </span>

        <span className="font-semibold text-[15px] text-[#15803D] tabular-nums break-words">
          {formatMoney(summary.verifiedPayments, "JMD")}
        </span>

        <span className="text-[12px] text-[#5D5F5F]">
          USD advances:{" "}
          {formatMoney(summary.advancePaymentsUSD, "USD")}
        </span>

      </div>

      {/* Outstanding */}
      <div className="bg-white border border-[#E2E2E2] rounded-md p-3 flex flex-col justify-between gap-1">

        <span className="font-semibold text-[12px] text-[#5D5F5F] truncate">
          Outstanding
        </span>

        <span
          className={`font-semibold text-[15px] tabular-nums break-words ${
            summary.outstanding > 0
              ? "text-[#B45309]"
              : "text-[#15803D]"
          }`}
        >
          {formatMoney(summary.outstanding, "JMD")}
        </span>

        <span
          className={`text-[12px] ${
            summary.outstanding > 0
              ? "text-[#B45309]"
              : "text-[#15803D]"
          }`}
        >
          {summary.outstanding > 0
            ? "Payment pending"
            : "No outstanding balance"}
        </span>

      </div>

    </section>
  );
}
