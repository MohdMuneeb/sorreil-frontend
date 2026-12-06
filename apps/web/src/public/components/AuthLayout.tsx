"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Package } from "lucide-react";

export default function AuthLayout({
  children,
  admin = false,
}: {
  children: ReactNode;
  admin?: boolean;
}) {
  return (
    <div
      className="portal-theme flex min-h-dvh flex-col bg-[#F2F2F2]"
    >
      <header className="bg-[#0A1F44] text-white">
        <div className="mx-auto flex min-h-16 max-w-[1200px] items-center justify-between gap-4 px-4">
          <Link
            href={admin ? "" : "/login"}
            className="flex items-center gap-3"
          >
            <span className="grid size-10 place-items-center rounded-md bg-[#FF6A00] text-[#0A1F44]">
              <Package size={23} />
            </span>
            <div>
              <div className="text-sm font-bold">
                SORREIL LOGISTICS
              </div>
              <div className="text-xs text-white/70">
                {admin ? "Admin Portal" : "Customer Portal"}
              </div>
            </div>
          </Link>

          {!admin && (
            <div className="flex gap-2">
              <Link
                href="/login"
                className="rounded-md border border-white/30 px-4 py-2 text-xs font-semibold"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-[#FF6A00] px-4 py-2 text-xs font-semibold"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 lg:py-12">
        {children}
      </main>

      <footer className="border-t-4 border-[#FF6A00] bg-[#0A1F44] px-4 py-5 text-center text-xs text-white/80">
        © {new Date().getFullYear()} Surreil Logistics.
        All rights reserved.
      </footer>
    </div>
  );
}