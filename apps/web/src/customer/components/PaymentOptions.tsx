"use client";


import { useEffect, useState } from 'react';
import { getCustomerToken } from '@/api/auth.api';
import { CreditCard, Wallet, Clock } from 'lucide-react';

import { Button } from '@/components/portal-ui/button';

import {
  getPackagePaymentSummary,
  setPaymentPreference,
  PAYMENT_EVENT,
} from '@/api/payments.api';

import { getPaymentPolicy } from '@/api/paymentPolicy.api';

import {
  formatMoney,
} from '@/lib/paymentUtils';

import type {
  PackagePaymentSummary,
  PaymentPreference,
} from '@/types/payment';

export default function PaymentOptions({
  packageId,
}: {
  packageId: string;
}) {
  const [summary, setSummary] =
    useState<PackagePaymentSummary | null>(null);

  const [policy, setPolicy] = useState<Awaited<ReturnType<typeof getPaymentPolicy>>>();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      try {
        const token = getCustomerToken();
        if (!token) throw new Error("Please log in again.");
        const [result, rules] = await Promise.all([getPackagePaymentSummary(packageId), getPaymentPolicy(token)]);

        if (active) {
          setSummary(result);
          setPolicy(rules);
        }
      } catch {
        if (active) {
          setError('Unable to load payment information.');
        }
      }
    };

    refresh();

    window.addEventListener(PAYMENT_EVENT, refresh);
    window.addEventListener('storage', refresh);

    return () => {
      active = false;

      window.removeEventListener(PAYMENT_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [packageId]);

  async function selectPreference(
    preference: PaymentPreference
  ) {
    setBusy(true);
    setError('');

    try {
      const result = await setPaymentPreference(
        packageId,
        preference
      );

      setSummary(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update preference.'
      );
    } finally {
      setBusy(false);
    }
  }

  if (!summary || !policy) {
    return (
      <div className="rounded-lg border bg-white p-5 text-sm">
        {error || 'Loading payment information...'}
      </div>
    );
  }

  const remaining = Math.max(
    0,
    summary.estimatedAmount - summary.paidAmount
  );

  const statusLabel =
    summary.status === 'ADVANCE_RECEIVED'
      ? 'Advance Received'
      : summary.status === 'NOT_DUE'
        ? 'Not Due'
        : summary.status === 'PARTIALLY_PAID'
          ? 'Partially Paid'
          : summary.status === 'PAID'
            ? 'Paid'
            : summary.status === 'REFUNDED'
              ? 'Refunded'
              : 'Unpaid';

  return (
    <section className="no-print rounded-xl border border-[#E2E2E2] bg-white p-5 sm:p-6 space-y-5">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0A1F44]">
            <Wallet size={21} />
            Payment Information
          </h2>

          <p className="mt-1 text-xs text-[#5D5F5F]">
            Manage your shipping payment preference.
          </p>
        </div>

        <span className="rounded-full bg-[#F2F2F2] px-3 py-1 text-xs font-semibold text-[#0A1F44]">
          {statusLabel}
        </span>

      </div>

      {/* Payment Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        {[
          ['Estimated Charges', summary.estimatedAmount],
          ['Advance Paid', summary.paidAmount],
          ['Remaining Estimate', remaining],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-4"
          >
            <p className="text-xs text-[#5D5F5F]">
              {label}
            </p>

            <p className="mt-2 text-lg font-bold text-[#0A1F44]">
              {formatMoney(Number(value))}
            </p>
          </div>
        ))}

      </div>

      {/* Payment Preference */}
      <div className="space-y-3">

        <h3 className="text-sm font-semibold text-[#0A1F44]">
          Payment Preference
        </h3>

        <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
          summary.preference === 'POSTPAID'
            ? 'border-[#0A1F44] bg-[#F5F7FC]'
            : 'border-[#E2E2E2]'
        }`}>

          <input
            type="radio"
            name="payment-preference"
            checked={summary.preference === 'POSTPAID'}
            disabled={busy}
            onChange={() => selectPreference('POSTPAID')}
            className="mt-1 accent-[#0A1F44]"
          />

          <Clock size={20} className="text-[#0A1F44]" />

          <div>
            <p className="text-sm font-semibold">
              Postpaid — Pay Later
            </p>

            <p className="mt-1 text-xs text-[#5D5F5F]">
              Pay after your final invoice is issued.
            </p>
          </div>

        </label>

        {policy.allowAdvancePayment && (
          <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
            summary.preference === 'PREPAID'
              ? 'border-[#0A1F44] bg-[#F5F7FC]'
              : 'border-[#E2E2E2]'
          }`}>

            <input
              type="radio"
              name="payment-preference"
              checked={summary.preference === 'PREPAID'}
              disabled={busy}
              onChange={() => selectPreference('PREPAID')}
              className="mt-1 accent-[#0A1F44]"
            />

            <CreditCard
              size={20}
              className="text-[#0A1F44]"
            />

            <div>
              <p className="text-sm font-semibold">
                Prepaid — Advance Payment
              </p>

              <p className="mt-1 text-xs text-[#5D5F5F]">
                Save your advance payment preference.
              </p>
            </div>

          </label>
        )}

      </div>

      {policy.allowAdvancePayment && summary.preference === "PREPAID" && remaining > 0 && (
        <p className="rounded-lg border border-[#E2E2E2] p-4 text-sm">
          Online advance payments are unavailable.
        </p>
      )}

      {remaining === 0 && summary.paidAmount > 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Full estimated amount received. Final invoice
          adjustment may still be required.
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}


      <p className="text-xs leading-5 text-[#5D5F5F]">
        Advance payments will be adjusted against your
        final invoice. Remaining estimated charges are
        not an outstanding invoice balance.
      </p>

    </section>
  );
}
