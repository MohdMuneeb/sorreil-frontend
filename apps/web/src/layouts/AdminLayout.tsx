"use client";

import { useState, type ReactNode } from "react";


import AdminSidebar from "@/admin/components/AdminSidebar";
import AdminHeader from "@/admin/components/AdminHeader";
import AdminMobileNav from "@/admin/components/AdminMobileNav";

import UpcomingFeatureDialog from "@/components/shared/UpcomingFeatureDialog";

export default function AdminLayout({ children }: { children: ReactNode }) {

  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [coming, setComing] = useState("");

  return (
    <div
      className="portal-theme flex min-h-dvh bg-[#F2F2F2] text-[#1A1C1C]"

    >

      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">

        <AdminSidebar
          collapsed={collapsed}
          onComingSoon={setComing}
        />

      </div>

      <AdminMobileNav
        open={mobile}
        onOpenChange={setMobile}
        onComingSoon={setComing}
      />

      <div className="min-w-0 flex-1">

        <AdminHeader
          onToggle={() =>
            window.matchMedia("(min-width: 1024px)").matches
              ? setCollapsed(v => !v)
              : setMobile(true)
          }
          onComingSoon={setComing}
        />

        <main className="mx-auto w-full max-w-[1440px] p-4 lg:p-6">
          {children}
        </main>

      </div>

      <UpcomingFeatureDialog
        feature={coming}
        onClose={() => setComing("")}
      />

    </div>
  );
}