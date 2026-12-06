"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export function ResetForm() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (fragment) {
      setToken(fragment);
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
    setReady(true);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    const values = new FormData(event.currentTarget);
    try {
      if (token) {
        const password = String(values.get("password") ?? "");
        const confirmPassword = String(values.get("confirmPassword") ?? "");
        if (password !== confirmPassword || new TextEncoder().encode(password).length > 72) {
          throw new Error("Passwords must match and contain no more than 72 UTF-8 bytes.");
        }
        await api<void>("/auth/reset-password", { method: "POST", body: { token, password, confirmPassword } });
        setToken("");
        setDone(true);
        setNotice("Your password has been updated. Sign in again with your new password.");
      } else {
        const { message } = await api<{ message: string }>("/auth/forgot-password", {
          method: "POST", body: { email: String(values.get("email")).trim().toLowerCase() },
        });
        setNotice(message + " For an authorized demo account, ask the demo operator for the link.");
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to complete your request.");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <p role="status">Checking reset link…</p>;
  return (
    <div className="space-y-4">
      {!done && <form onSubmit={submit} className="space-y-4">
        {token ? <>
          <label className="block space-y-1">New password
            <Input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required />
          </label>
          <label className="block space-y-1">Confirm password
            <Input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={72} required />
          </label>
        </> : <label className="block space-y-1">Email address
          <Input name="email" type="email" autoComplete="email" required />
        </label>}
        <Button type="submit" disabled={busy}>{busy ? "Please wait…" : token ? "Reset password" : "Request reset link"}</Button>
        {token && <Button type="button" variant="ghost" disabled={busy} onClick={() => { setToken(""); setError(""); }}>Request a new link</Button>}
      </form>}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <Button asChild variant="outline"><Link href="/login">Back to log in</Link></Button>
    </div>
  );
}
