"use client";

import Link from "next/link";
import { Construction } from "lucide-react";

export default function CustomerModulePendingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">

      <section className="rounded-xl border bg-white p-10 text-center">

        <div className="mx-auto grid size-16 place-items-center rounded-xl bg-orange-50 text-[#FF6A00]">
          <Construction size={32} />
        </div>

        <h1 className="mt-5 text-xl font-bold text-[#0A1F44]">
          Account Integration in Progress
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
          This module is temporarily unavailable while
          customer-specific data integration is completed.
        </p>

        <Link
          href="/customer/dashboard"
          className="mt-6 inline-flex rounded-lg bg-[#FF6A00] px-5 py-3 text-xs font-bold text-[#0A1F44]"
        >
          Back to Dashboard
        </Link>

      </section>

    </main>
  );
}