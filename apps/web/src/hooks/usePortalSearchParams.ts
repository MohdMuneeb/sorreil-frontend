"use client";

import { useSearchParams } from "next/navigation";

export function usePortalSearchParams() {
  const params = useSearchParams();

  function setParams(values: Record<string, string>) {
    const query = new URLSearchParams(values).toString();
    window.history.pushState(null, "", window.location.pathname + (query ? "?" + query : ""));
  }

  return [params, setParams] as const;
}
