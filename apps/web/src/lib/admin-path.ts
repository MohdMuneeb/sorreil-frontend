export function getAdminPathname(pathname: string) {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return pathname;
  return pathname === "/" ? "/admin" : "/admin" + pathname;
}

export function getAdminHref(href: string, pathname: string) {
  if ((pathname === "/admin" || pathname.startsWith("/admin/")) ||
      (href !== "/admin" && !href.startsWith("/admin/"))) return href;
  return href.slice("/admin".length) || "/";
}
