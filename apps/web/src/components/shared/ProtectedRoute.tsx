"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getAdminHref } from "@/lib/admin-path";
import { AUTH_EVENT, getSession, refreshSession } from "@/api/auth.api";
import type { UserRole } from "@/types/auth";

export default function ProtectedRoute({ role, children }: {
  role: UserRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let checking = true;

    function refresh() {
      const authenticated = getSession(role)?.role === role;
      setAllowed(authenticated);
      if (!authenticated && !checking) {
        router.replace(role === "admin" ? getAdminHref("/admin/login", window.location.pathname) : "/login?next=" + encodeURIComponent(window.location.pathname + window.location.search));
      }
    }

    window.addEventListener(AUTH_EVENT, refresh);
    if (getSession(role)) {
      checking = false;
      refresh();
    } else {
      void refreshSession(role).then(() => {
        if (!active) return;
        checking = false;
        refresh();
      }).catch(failure => {
        if (active) setError(failure instanceof Error ? failure.message : "Unable to check your session.");
      });
    }
    return () => {
      window.removeEventListener(AUTH_EVENT, refresh);
      active = false;
    };
  }, [role, router, attempt]);

  if (error) return <p role="alert">{error} <button type="button" onClick={() => { setError(""); setAttempt(value => value + 1); }}>Retry</button></p>;

  return allowed ? children : <p role="status">Checking session...</p>;
}
