"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { MailCheck, Loader2 } from "lucide-react";

import AuthLayout from "./components/AuthLayout";

import {
  LOCAL_DEMO_CHALLENGE_KEY,
  VERIFICATION_EMAIL_KEY,
  verifyEmail,
  verifyLocalOtp,
  resendVerification,
} from "@/api/auth.api";

export default function VerifyEmailPage() {
  const [demoMode, setDemoMode] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const verificationStarted = useRef(false);
  const emailInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (verificationStarted.current) return;

    const params = new URLSearchParams(
      window.location.hash.slice(1)
    );

    const token = params.get("token");

    if (!token) {
      const query = new URLSearchParams(window.location.search);
      setEmail(sessionStorage.getItem(VERIFICATION_EMAIL_KEY) ?? "");
      if (query.get("delivery") === "failed") {
        setError("Your account was created, but the email could not be sent. Wait 60 seconds from signup and request a new code.");
      }
      if (query.get("demo") === "1") {
        const pending = sessionStorage.getItem(LOCAL_DEMO_CHALLENGE_KEY);
        setDemoMode(true);
        setChallenge(pending ?? "");
      }
      return;
    }

    verificationStarted.current = true;

    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search
    );

    async function handleVerification() {
      setVerifying(true);
      setError("");

      try {
        const customer = await verifyEmail({ token: token! });
        completeVerification(customer.status);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Verification failed. Request a new code."
        );
      } finally {
        setVerifying(false);
      }
    }

    void handleVerification();
  }, []);

  function completeVerification(status: string) {
    sessionStorage.removeItem(VERIFICATION_EMAIL_KEY);
    setVerified(true);
    setMessage(status === "Pending Verification"
      ? "Your email is verified. Your business account is awaiting staff approval."
      : "Your email has been verified successfully.");
  }

  async function handleOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || (demoMode && !challenge)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const customer = demoMode ? await verifyLocalOtp(challenge, code) : await verifyEmail({ email, code });
      if (demoMode) sessionStorage.removeItem(LOCAL_DEMO_CHALLENGE_KEY);
      completeVerification(customer.status);
    } catch (failure) {
      const status = (failure as { status?: number }).status;
      setError(demoMode && status === 400 ? "The code is incorrect or the verification request has expired."
        : failure instanceof Error ? failure.message : "Unable to verify the code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (loading || !emailInput.current?.reportValidity()) return;

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await resendVerification(email);
      setCode("");
      setMessage(result.message);
      if (new URLSearchParams(window.location.search).has("delivery")) {
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to resend verification email."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <section className="w-full max-w-[460px] rounded-2xl border bg-white p-8 text-center shadow-sm">

        <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-orange-50 text-[#FF6A00]">
          {verifying ? (
            <Loader2 size={32} className="animate-spin" />
          ) : (
            <MailCheck size={32} />
          )}
        </div>

        <h1 className="text-2xl font-bold text-[#0A1F44]">
          {verified
            ? "Email verified"
            : "Verify your email"}
        </h1>

        {verifying ? (
          <p className="mt-3 text-sm text-gray-500">
            Verifying your email address...
          </p>
        ) : verified ? (
          <>
            <p className="mt-3 text-sm text-green-700">
              {message}
            </p>

            <Link
              href="/login"
              className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-[#FF6A00] text-sm font-bold text-[#0A1F44]"
            >
              Continue to Login
            </Link>
          </>
        ) : demoMode ? (
          <form onSubmit={handleOtp} className="mt-4 space-y-4 text-left">
            {challenge ? <>
              <p className="text-sm text-gray-600">Enter the six-digit code to verify your local demo account.</p>
              <label className="block text-sm font-semibold text-[#0A1F44]">
                Verification code
                <input className="mt-2 h-11 w-full rounded-lg border bg-[#F5F6FA] px-3" value={code}
                  onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required />
              </label>
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="h-11 w-full rounded-lg bg-[#FF6A00] text-sm font-bold text-[#0A1F44]">
                {loading ? "Verifying..." : "Verify code"}
              </button>
            </> : <p role="alert" className="text-sm text-red-600">Open verification in the same tab you used to sign up.</p>}
          </form>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter the six-digit code sent to your registered email address.
            </p>

            <div className="my-5 rounded-lg bg-orange-50 p-3 text-xs leading-5 text-orange-900">
              Check your spam folder if the email hasn’t arrived. Codes expire after five minutes.
            </div>

            <form onSubmit={handleOtp} className="space-y-4" aria-busy={loading}>

              <label className="block text-left">
                <span className="mb-2 block text-xs font-semibold text-[#0A1F44]">
                  Email address
                </span>

                <input
                  ref={emailInput}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  className="h-11 w-full rounded-lg border bg-[#F5F6FA] px-3 text-sm outline-none focus:border-[#FF6A00]"
                />
              </label>

              <label className="block text-left">
                <span className="mb-2 block text-xs font-semibold text-[#0A1F44]">Verification code</span>
                <input
                  className="h-11 w-full rounded-lg border bg-[#F5F6FA] px-3 text-sm outline-none focus:border-[#FF6A00]"
                  value={code}
                  onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  disabled={loading}
                  required
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="mt-3 text-xs text-red-600"
                >
                  {error}
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className="mt-3 text-xs text-green-700"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6A00] text-sm font-bold text-[#0A1F44] disabled:cursor-not-allowed disabled:opacity-70"
              >
                Verify code
              </button>

              <button type="button" disabled={loading} onClick={handleResend}
                className="text-sm font-semibold text-[#B84D00] disabled:opacity-70">
                Resend code
              </button>
            </form>

            <Link
              href="/login"
              className="mt-5 inline-block text-xs font-semibold text-[#B84D00]"
            >
              Back to Login
            </Link>
          </>
        )}

      </section>
    </AuthLayout>
  );
}
