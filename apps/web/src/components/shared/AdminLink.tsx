"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { getAdminHref } from "@/lib/admin-path";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export default function AdminLink({ href, ...props }: Props) {
  return <Link {...props} href={getAdminHref(href, usePathname())} />;
}
