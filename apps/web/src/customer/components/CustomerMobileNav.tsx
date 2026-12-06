"use client";

import PortalNavLink from "@/components/shared/PortalNavLink";
import { LayoutDashboard, Mailbox, Package, ReceiptText } from "lucide-react";
export default function CustomerMobileNav() {
    return (<nav className={"lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF] border-t border-[#E2E2E2] h-16 px-2 grid grid-cols-4 gap-1"} aria-label="Mobile Navigation">
    <PortalNavLink className={"aria-[current=page]:text-[#A14000] flex flex-col items-center justify-center text-[#5D5F5F] text-[#5D5F5F]"} href="/customer/dashboard">
    <LayoutDashboard className="inline-block shrink-0 size-5" aria-hidden="true"/>
    <span className={"text-[11px]"}>
Home
    </span>
    </PortalNavLink>
    <PortalNavLink className={"aria-[current=page]:text-[#A14000] flex flex-col items-center justify-center text-[#5D5F5F]"} href="/customer/mailbox">
    <Mailbox className="inline-block shrink-0 size-5" aria-hidden="true"/>
    <span className={"text-[11px]"}>
Mailbox
    </span>
    </PortalNavLink>
    <PortalNavLink className={"aria-[current=page]:text-[#A14000] flex flex-col items-center justify-center text-[#5D5F5F] text-[#5D5F5F]"} href="/customer/packages">
    <Package className="inline-block shrink-0 size-5" aria-hidden="true"/>
    <span className={"text-[11px]"}>
Packages
    </span>
    </PortalNavLink>
    <PortalNavLink className={"aria-[current=page]:text-[#A14000] flex flex-col items-center justify-center text-[#5D5F5F] text-[#5D5F5F]"} href="/customer/invoices">
    <ReceiptText className="inline-block shrink-0 size-5" aria-hidden="true"/>
    <span className={"text-[11px]"}>
Invoices
    </span>
    </PortalNavLink>
    </nav>);
}
