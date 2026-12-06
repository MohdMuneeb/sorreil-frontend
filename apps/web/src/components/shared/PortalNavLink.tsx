"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { getAdminHref, getAdminPathname } from "@/lib/admin-path";

type Props = Omit<ComponentProps<typeof Link>, "href" | "className" | "children"> & {
  href: string;
  children?: React.ReactNode | ((state: { isActive: boolean }) => React.ReactNode);
  className?: string | ((state: { isActive: boolean }) => string);
};

export default function PortalNavLink({ href, className, children, ...props }: Props) {
  const current = usePathname();
  const pathname = href.startsWith("/admin/") ? getAdminPathname(current) : current;
  const isActive = pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      {...props}
      href={getAdminHref(href, current)}
      aria-current={isActive ? "page" : undefined}
      className={typeof className === "function" ? className({ isActive }) : className}
    >
      {typeof children === "function" ? children({ isActive }) : children}
    </Link>
  );
}
