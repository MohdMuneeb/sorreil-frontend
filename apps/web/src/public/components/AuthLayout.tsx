
"use client";

import type { ReactNode } from "react";

export default function AuthLayout({
  children,
  admin = false,
}: {
  children: ReactNode;
  admin?: boolean;
}) {
  return (
    <div
      className="portal-theme min-h-dvh bg-[#F2F2F2]"
      data-portal={admin ? "admin" : "customer"}
    >
      <div className="mx-auto flex min-h-dvh w-full flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </div>
    </div>
  );
}
