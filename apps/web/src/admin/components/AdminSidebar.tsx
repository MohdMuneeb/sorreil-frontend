"use client";

import { toast } from "sonner";

import { useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import Link from "@/components/shared/AdminLink";
import PortalNavLink from "@/components/shared/PortalNavLink";

import { Lock, Settings, LogOut } from "lucide-react";
import { logout } from "@/api/auth.api";

import { adminGroups, upcoming } from "./adminNavigation";

import {
  getAdminProfile,
  ADMIN_PROFILE_EVENT,
} from "@/api/adminProfile.api";

interface Props {
  collapsed?: boolean;
  onNavigate?: () => void;
  onComingSoon: (name: string) => void;
}

// ---------- Shared styles ----------
const row =
  "group relative flex h-9 w-full shrink-0 items-center rounded-lg text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#FF6A00]";

const idleRow = "text-[#C3CEE3] hover:bg-white/[0.07] hover:text-white";

const iconBox = "flex w-12 shrink-0 items-center justify-center";

const heading =
  "truncate px-3 text-[10px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#8393B2]";

export default function AdminSidebar({
  collapsed = false,
  onNavigate,
  onComingSoon,
}: Props) {
  const { data: profile, error: profileError } = useApiResource(getAdminProfile, ADMIN_PROFILE_EVENT);
  const [hovered, setHovered] = useState(false);

  const initials =
    `${profile?.firstName[0] || ""}${profile?.lastName[0] || ""}`
      .toUpperCase();

  // A collapsed sidebar opens while the mouse is over it
  const open = !collapsed || hovered;

  // Text fades out when the sidebar is closed
  const fade = `overflow-hidden whitespace-nowrap transition-opacity duration-200 ${
    open ? "opacity-100" : "opacity-0"
  }`;

  // Section title when open, thin divider when closed
  const sectionTitle = (title: string) => (
    <div className="flex h-6 items-center">
      {open ? (
        <p className={heading}>{title}</p>
      ) : (
        <span className="mx-3 h-px flex-1 bg-white/10" />
      )}
    </div>
  );

  return (
    <aside title={profileError || undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-gradient-to-b from-[#0D2754] via-[#0A1F44] to-[#061530] text-white transition-[width] duration-300 ease-out ${
        open ? "w-64" : "w-[72px]"
      }`}
    >
      {/* Logo */}
      <Link
        href="/admin/dashboard"
        onClick={onNavigate}
        aria-label="Sorreil Logistics Admin Portal"
        className="flex h-[76px] shrink-0 flex-col items-center justify-center gap-1 border-b border-white/10 px-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF6A00]"
      >
        <img
          src="/logo.png"
          alt="Sorreil Logistics"
          className={`h-auto max-h-11 object-contain transition-[width] duration-300 ease-out ${
            open ? "w-[150px]" : "w-[52px]"
          }`}
        />

        {/* {open && (
          <span className="whitespace-nowrap text-[9px] font-semibold uppercase leading-3 tracking-[0.2em] text-[#FFB47E]">
            Admin Portal
          </span>
        )} */}
      </Link>

      {/* Navigation (scrollable, scrollbar hidden) */}
      <nav
        className="min-h-0 flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Admin navigation"
      >
        {adminGroups.map(group => (
          <div key={group.title} className="space-y-0.5">
            {sectionTitle(group.title)}

            {group.items.map(({ label, path, icon: Icon }) => (
              <PortalNavLink
                key={path}
                href={path}
                title={label}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `${row} ${
                    isActive
                      ? "bg-gradient-to-r from-[#FF6A00]/25 to-[#FF6A00]/5 font-semibold text-white"
                      : idleRow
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
          </div>
        ))}

        {/* Upcoming Modules */}
        <div className="space-y-0.5 border-t border-white/10 pt-2">
          {sectionTitle("Upcoming Modules")}

          {upcoming.map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              title={`${label} — Upcoming Development`}
              aria-label={`${label} — Upcoming Development`}
              onClick={() => onComingSoon(label)}
              className={`${row} text-left text-[#8E9DBB] hover:bg-white/[0.07] hover:text-white`}
            >
              <span className={iconBox}>
                <Icon size={17} />
              </span>

              <span className={`${fade} min-w-0 flex-1 text-ellipsis`}>
                {label}
              </span>

              {open && <Lock size={12} className="mr-3 shrink-0 text-[#FFB47E]" />}
            </button>
          ))}
        </div>
      </nav>

      {/* Footer: profile, settings, logout */}
      <div className="shrink-0 space-y-0.5 border-t border-white/10 px-3 py-2">
        {/* <Link
          href="/admin/profile"
          title="My Profile"
          onClick={onNavigate}
          className="flex h-12 items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] outline-none transition-colors hover:bg-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
        >
          <span className="flex w-[46px] shrink-0 items-center justify-center">
            <span className="grid size-8 place-items-center rounded-lg bg-[#FF6A00] text-xs font-bold text-[#0A1F44]">
              {initials}
            </span>
          </span>

          <span className={`${fade} min-w-0 flex-1 pr-2`}>
            <b className="block truncate text-[12px] leading-4">
              {profile?.firstName} {profile?.lastName}
            </b>
            <span className="block truncate text-[11px] leading-4 text-[#8393B2]">
              {profile.role}
            </span>
          </span>
        </Link> */}

        <button
          type="button"
          className={`${row} ${idleRow}`}
          onClick={() => onComingSoon("Settings")}
          title="Settings — Upcoming"
        >
          <span className={iconBox}>
            <Settings size={17} />
          </span>

          <span className={`${fade} flex-1 text-left`}>Settings</span>

          {open && <Lock size={12} className="mr-3 shrink-0 text-[#FFB47E]" />}
        </button>

        {/* <Link
          className={`${row} text-[#FCA5A5] hover:bg-red-500/10 hover:text-red-200`}
          href="/admin/login"
          title="Logout"
          onClick={() => {
            void logout("admin").catch(() => toast.error("Signed out locally. The server sign-out request failed."));
            onNavigate?.();
          }}
        >
          <span className={iconBox}>
            <LogOut size={17} />
          </span>

          <span className={fade}>Logout</span>
        </Link> */}
      </div>
    </aside>
  );
}