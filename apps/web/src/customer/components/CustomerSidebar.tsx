"use client";

import { useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import PortalNavLink from "@/components/shared/PortalNavLink";

import {
  Calculator,
  BookOpen,
  BellPlus,
  CircleHelp,
  LayoutDashboard,
  Mailbox,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  Truck,
  Target,
  Lock,
} from "lucide-react";

import { getCustomerProfile } from "@/api/customerProfile.api";

interface Props {
  onComingSoon: (name: string) => void;
}

const navigation = [
  { label: "Dashboard", path: "/customer/dashboard", icon: LayoutDashboard },
  { label: "My Smart Mailbox", path: "/customer/mailbox", icon: Mailbox },
  { label: "Pre-alerts", path: "/customer/pre-alerts", icon: BellPlus },
  { label: "My Packages", path: "/customer/packages", icon: Package },
  { label: "Track Shipment", path: "/customer/tracking", icon: Target },
  { label: "Shipping Calculator", path: "/customer/calculator", icon: Calculator },
  { label: "How to Shop", path: "/customer/how-to-shop", icon: BookOpen },
  { label: "Invoices & Payments", path: "/customer/invoices", icon: ReceiptText },
];

const upcoming = [
  { label: "Deliveries & Pickups", icon: Truck },
  { label: "Getting Started", icon: CircleHelp },
];

const PIN_KEY = "customer-sidebar-pinned";

const itemBase =
  "group relative flex h-9 w-full shrink-0 items-center rounded-lg text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#FF6A00]";

const iconBox = "flex w-12 shrink-0 items-center justify-center";

function readPinned() {
  try {
    return localStorage.getItem(PIN_KEY) === "true";
  } catch {
    return false;
  }
}

export default function CustomerSidebar({ onComingSoon }: Props) {
  const { data: profile } = useApiResource(getCustomerProfile);

  const [pinned, setPinned] = useState(readPinned);
  const [hovered, setHovered] = useState(false);

  const open = pinned || hovered;

  // Text fades out when the sidebar is collapsed
  const fade = `overflow-hidden whitespace-nowrap transition-opacity duration-200 ${
    open ? "opacity-100" : "opacity-0"
  }`;

  const togglePinned = () => {
    const next = !pinned;
    setPinned(next);
    setHovered(false);

    try {
      localStorage.setItem(PIN_KEY, String(next));
    } catch {
      // Storage unavailable: preference is kept only for this visit
    }
  };

  return (
    // Width follows the open state, so the page content resizes with it
    <aside
      className={`sticky top-0 z-40 hidden h-dvh shrink-0 self-start transition-[width] duration-300 ease-out lg:block ${
        open ? "w-[248px]" : "w-[72px]"
      }`}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setHovered(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
        }}
        className="flex h-full w-full flex-col border-r border-white/10 bg-gradient-to-b from-[#0D2754] via-[#0A1F44] to-[#061530] text-white"
      >
        {/* Open / close button */}
        <button
          type="button"
          onClick={togglePinned}
          aria-label={pinned ? "Collapse sidebar" : "Keep sidebar open"}
          aria-pressed={pinned}
          title={pinned ? "Collapse sidebar" : "Keep sidebar open"}
          className="absolute -right-3.5 top-[18px] z-10 flex size-7 items-center justify-center rounded-full border border-[#E2E2E2] bg-white text-[#0A1F44] shadow-md outline-none transition-colors hover:border-[#FF6A00] hover:bg-[#FF6A00] hover:text-white focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
        >
          {pinned ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
        </button>

        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center justify-center border-b border-white/10 px-2">
          <PortalNavLink
            href="/customer/dashboard"
            aria-label="Surreil Logistics"
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
          >
            <img
              src="/logo.png"
              alt="Surreil Logistics"
              className={`h-auto max-h-12 object-contain transition-[width] duration-300 ease-out ${
                open ? "w-[150px]" : "w-[46px]"
              }`}
            />
          </PortalNavLink>
        </div>

        {/* Navigation */}
        <nav
          className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Customer Navigation"
        >
          {navigation.map(({ label, path, icon: Icon }) => (
            <PortalNavLink
              key={path}
              href={path}
              className={({ isActive }) =>
                `${itemBase} ${
                  isActive
                    ? "bg-gradient-to-r from-[#FF6A00]/25 to-[#FF6A00]/5 font-semibold text-white"
                    : "text-[#C3CEE3] hover:bg-white/[0.07] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[#FF6A00]" />
                  )}

                  <span className={iconBox}>
                    <Icon
                      size={18}
                      className={`transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? "text-[#FF6A00]" : ""
                      }`}
                    />
                  </span>

                  <span className={fade}>{label}</span>
                </>
              )}
            </PortalNavLink>
          ))}

          {/* Upcoming Features */}
          <div className="mt-2 shrink-0 space-y-0.5 border-t border-white/10 pt-2">
            <p className={`${fade} px-3 py-1 text-[10px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#8393B2]`}>
              Upcoming Features
            </p>

            {upcoming.map(({ label, icon: Icon }) => (
              <button
                type="button"
                key={label}
                onClick={() => onComingSoon(label)}
                className={`${itemBase} text-left text-[#8E9DBB] hover:bg-white/[0.07] hover:text-white`}
              >
                <span className={iconBox}>
                  <Icon size={18} />
                </span>

                <span className={`${fade} min-w-0 flex-1`}>{label}</span>

                <span className={`${fade} mr-3 shrink-0`}>
                  <Lock size={12} className="text-[#FFB47E]" />
                </span>
              </button>
            ))}
          </div>
        </nav>

        {/* Mailbox */}
        <div className="shrink-0 border-t border-white/10 px-3 py-2">
          <div
            title={`Mailbox: ${profile?.mailboxId}`}
            className="flex h-11 items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06]"
          >
            <span className="relative flex w-[46px] shrink-0 items-center justify-center">
              <Mailbox size={18} className="text-[#FF6A00]" />
              <span className="absolute -top-0.5 right-3 size-1.5 rounded-full bg-[#FF6A00]" />
            </span>

            <span className={`${fade} min-w-0 flex-1 pr-2`}>
              <span className="block text-[10px] leading-4 text-[#8393B2]">
                Mailbox ID
              </span>
              <span className="block truncate font-mono text-[12px] font-semibold leading-4 text-white">
                {profile?.mailboxId}
              </span>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}