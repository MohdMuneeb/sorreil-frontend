"use client";

import { Package } from 'lucide-react';
import Link from "next/link";

export default function PackagesEmptyState() {
  return (
    <section className="flex flex-col items-center gap-3 rounded-[10px] border border-[#E2E2E2] bg-white p-6 text-center sm:p-8">
      <span className="flex size-12 items-center justify-center rounded-full border border-[#E2E2E2] bg-[#F8F8F8] text-[#0A1F44]">
        <Package size={24} aria-hidden="true" />
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-lg font-semibold leading-[26px] tracking-[-0.2px] text-[#0A1F44]">No packages yet</h2>
        <p className="text-pretty text-sm leading-5 text-[#5D5F5F]">Your packages will appear here once they are received and identified at our USA warehouse.</p>
        <p className="mt-1 text-[13px] leading-[18px] text-[#5D5F5F]">Already placed an online order?</p>
      </div>
      <div className="mt-1 flex flex-col items-center gap-3 sm:flex-row">
        <Link href="/customer/pre-alerts/create" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FF6A00] px-4 text-[13px] font-medium text-[#0A1F44] hover:bg-[#E05E00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1F44]">Create Pre-alert</Link>
        <Link href="/customer/mailbox" className="text-xs font-semibold text-[#0A1F44] hover:underline">View My USA Address</Link>
      </div>
    </section>
  );
}
