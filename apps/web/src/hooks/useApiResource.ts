"use client";

import { useEffect, useState } from "react";

export function useApiResource<T>(load: () => Promise<T>, event?: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let request = 0;
    async function refresh() {
      const current = ++request;
      try {
        const result = await load();
        if (!active || request !== current) return;
        setData(result);
        setError("");
      } catch (failure) {
        if (!active || request !== current) return;
        setData(undefined);
        setError(failure instanceof Error ? failure.message : "Unable to load data.");
      }
    }

    void refresh();
    if (event) window.addEventListener(event, refresh);
    return () => {
      active = false;
      if (event) window.removeEventListener(event, refresh);
    };
  }, [load, event]);

  return { data, error };
}
