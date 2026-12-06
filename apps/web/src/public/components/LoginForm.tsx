"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Loader2,
} from "lucide-react";

import { getAdminHref } from "@/lib/admin-path";
import AuthLayout from "./AuthLayout";

import {
  loginAdmin,
  loginCustomer,
} from "@/api/auth.api";

export default function LoginForm({
  admin = false,
}: {
  admin?: boolean;
}) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      if (admin) {
        await loginAdmin(email, password);

        router.replace(
          getAdminHref(
            "/admin/dashboard",
            window.location.pathname
          )
        );
      } else {
        await loginCustomer(email, password);

        const next = new URLSearchParams(window.location.search).get("next");
        const target = next && next.startsWith("/customer/") ? new URL(next, window.location.origin) : null;
        router.replace(target?.origin === window.location.origin && target.pathname.startsWith("/customer/")
          ? target.pathname + target.search
          : "/customer/dashboard");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout admin={admin}>
      <section className="w-full max-w-[460px] rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">

        <div className="mb-5 grid size-12 place-items-center rounded-xl bg-orange-50 text-[#FF6A00]">
          <LockKeyhole size={24} />
        </div>

        <h1 className="text-2xl font-extrabold text-[#0A1F44]">
          {admin ? "Admin Login" : "Welcome back"}
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {admin
            ? "Sign in to the Surreil administration portal."
            : "Sign in to manage your shipments and mailbox."}
        </p>

        <form
          onSubmit={handleLogin}
          className="mt-6 space-y-5"
          aria-busy={loading}
        >

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-[#0A1F44]">
              Email address
            </span>

            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-3.5 text-gray-500"
              />

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                disabled={loading}
                autoComplete="username"
                className="h-11 w-full rounded-lg border border-gray-300 bg-[#F5F6FA] pl-10 pr-3 text-sm outline-none focus:border-[#FF6A00]"
              />
            </div>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-[#0A1F44]">
              Password
            </span>

            <div className="relative">
              <LockKeyhole
                size={16}
                className="absolute left-3 top-3.5 text-gray-500"
              />

              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                disabled={loading}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-11 w-full rounded-lg border border-gray-300 bg-[#F5F6FA] pl-10 pr-10 text-sm outline-none focus:border-[#FF6A00]"
              />

              <button
                type="button"
                aria-label={
                  show ? "Hide password" : "Show password"
                }
                onClick={() => setShow(v => !v)}
                className="absolute right-3 top-3.5 text-gray-500"
              >
                {show
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </div>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              {error}
              {!admin && error === "Please verify your email first." && (
                <Link href="/verify-email" className="ml-1 font-semibold underline">
                  Verify your email
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6A00] text-sm font-bold text-[#0A1F44] hover:bg-[#E96000] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2
                  size={17}
                  className="animate-spin"
                />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </button>

        </form>

        {!admin && (
          <p className="mt-5 text-center text-xs text-gray-500">
            New to Surreil?{" "}
            <Link
              href="/signup"
              className="font-bold text-[#B84D00]"
            >
              Create an account
            </Link>
          </p>
        )}

      </section>
    </AuthLayout>
  );
}
