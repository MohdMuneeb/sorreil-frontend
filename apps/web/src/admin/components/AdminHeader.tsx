"use client";

import { toast } from "sonner";

import { getAdminHref, getAdminPathname } from "@/lib/admin-path";
import { useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Menu, Search, ChevronDown } from "lucide-react";

import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { logout } from "@/api/auth.api";

import {
  getAdminProfile,
  ADMIN_PROFILE_EVENT,
} from "@/api/adminProfile.api";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/portal-ui/dropdown-menu";

import { adminGroups } from "./adminNavigation";

export default function AdminHeader({
  onToggle,
  onComingSoon,
}: {
  onToggle: () => void;
  onComingSoon: (name: string) => void;
}) {
  const router = useRouter();
  const current = usePathname();
  const pathname = getAdminPathname(current);

  const [query, setQuery] = useState("");
  const { data: adminProfile, error: profileError } = useApiResource(getAdminProfile, ADMIN_PROFILE_EVENT);

  const adminName =
    `${adminProfile?.firstName ?? ""} ${adminProfile?.lastName ?? ""}`;

  const adminInitials =
    `${adminProfile?.firstName[0] || ""}${adminProfile?.lastName[0] || ""}`
      .toUpperCase();

  const label =
    pathname === "/admin/profile"
      ? "My Profile"
      : adminGroups
        .flatMap(g => g.items)
        .find(i => pathname.startsWith(i.path))?.label ?? "Dashboard";

  return (
    <header title={profileError || undefined} className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E2E2] bg-white px-4 lg:px-6">

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          aria-label="Toggle navigation"
        >
          <Menu size={19} />
        </Button>

        <span className="text-xs text-gray-500">
          Admin / <b className="text-[#0A1F44]">{label}</b>
        </span>
      </div>

      <form
        className="relative hidden max-w-md flex-1 md:block"
        onSubmit={e => {
          e.preventDefault();

          if (query.trim()) {
            router.push(getAdminHref(`/admin/search?q=${encodeURIComponent(query.trim())}`, current));
          }
        }}
      >
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <Input
          aria-label="Global search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search parcel, tracking ID or customer..."
          className="bg-[#F8F8F8] pl-9 text-xs"
        />
      </form>

      <div className="flex items-center gap-2">

        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          onClick={() => onComingSoon("Notifications")}
        >
          <Bell size={18} />
        </Button>

        <DropdownMenu>

          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-10 gap-2 px-2">

              <span className="grid size-7 place-items-center rounded bg-[#0A1F44] text-xs text-white">
                {adminInitials}
              </span>

              <span className="hidden text-left text-xs sm:block">
                <b>{adminName}</b>
                <br />
                <span className="font-normal text-gray-500">
                  {adminProfile?.role}
                </span>
              </span>

              <ChevronDown size={15} />

            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">

            <DropdownMenuItem
              onSelect={() => router.push(getAdminHref("/admin/profile", current))}
            >
              My Profile
            </DropdownMenuItem>

            <DropdownMenuItem
              onSelect={() => onComingSoon("Settings")}
            >
              Admin Settings
            </DropdownMenuItem>

            <DropdownMenuItem
              onSelect={() => {
                void logout("admin").catch(() => toast.error("Signed out locally. The server sign-out request failed."));
                router.replace(getAdminHref("/admin/login", current));
              }}
            >
              Logout
            </DropdownMenuItem>

          </DropdownMenuContent>

        </DropdownMenu>

      </div>
    </header>
  );
}