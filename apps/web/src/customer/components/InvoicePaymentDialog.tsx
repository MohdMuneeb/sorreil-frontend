"use client";

import { useEffect, useState } from 'react';
import { getCustomerToken } from '@/api/auth.api';

import {
  CreditCard,
  ShieldCheck,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Label } from '@/components/portal-ui/label';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/portal-ui/dialog';

import type {
  Invoice,
  InvoicePaymentSummary,
} from '@/types/invoice';


import {
} from '@/api/payments.api';

import {
  getInvoicePaymentSummary,
} from '@/api/invoices.api';

import {
  getPaymentPolicy,
} from '@/api/paymentPolicy.api';

import {
  formatMoney,
} from '@/lib/paymentUtils';

interface Props {
  invoice: Invoice | null;
  onClose: () => void;
}

export default function InvoicePaymentDialog({
  invoice,
  onClose,
}: Props) {

  const [summary, setSummary] =
    useState<InvoicePaymentSummary | null>(null);

  const [amount, setAmount] = useState('');
  const [mode, setMode] =
    useState<'FULL' | 'PARTIAL'>('FULL');

  const [error, setError] = useState('');


  const [policy, setPolicy] = useState<Awaited<ReturnType<typeof getPaymentPolicy>>>();

  const invoiceId = invoice?.id;

  useEffect(() => {
    setSummary(null);
    setError('');
    setAmount('');
    setMode('FULL');
  }, [invoiceId]);

  useEffect(() => {
    if (!invoice) return;

    let active = true;

    const token = getCustomerToken();
    if (!token) {
      setError("Please log in again.");
      return;
    }

    setPolicy(undefined);
    Promise.all([getInvoicePaymentSummary(invoice, token), getPaymentPolicy(token)])
      .then(([result, rules]) => {
        if (!active) return;

        setPolicy(rules);
        setSummary(result);
        setAmount(
          (result.outstandingAmount / 100).toFixed(2)
        );
      })
      .catch(() => {
        if (active) {
          setError('Unable to load payment balance.');
        }
      });

    return () => {
      active = false;
    };
  }, [invoice]);

  if (!invoice) return null;

  const current = invoice;

  return (
    <Dialog
      open={!!invoice}
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >

      <DialogContent className="sm:max-w-[480px] max-h-[92dvh] overflow-y-auto bg-white p-6">

        <DialogTitle className="text-xl font-bold text-[#0A1F44]">
          Pay Invoice
        </DialogTitle>

        <DialogDescription>
          Review your outstanding balance.
        </DialogDescription>


          <div className="space-y-5">

            <div className="space-y-3 rounded-xl bg-[#F2F2F2] p-4 text-sm">

              <div className="flex justify-between">
                <span>Invoice Number</span>
                <span className="font-semibold">
                  {current.id}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Invoice Total</span>
                <span>{formatMoney(current.total, 'JMD')}</span>
              </div>

              <div className="flex justify-between">
                <span>Already Paid</span>
                <span className="text-green-700">
                  {summary
                    ? formatMoney(summary.paidAmount, 'JMD')
                    : '—'}
                </span>
              </div>

              <div className="flex justify-between border-t pt-3 font-bold text-[#0A1F44]">
                <span>Outstanding Balance</span>

                <span>
                  {summary
                    ? formatMoney(
                        summary.outstandingAmount,
                        'JMD'
                      )
                    : 'Loading...'}
                </span>
              </div>
            </div>

            {policy?.allowPartialPayment && (
              <div className="space-y-2">

                <Label>Payment Amount</Label>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                  <input
                    type="radio"
                    name="payment-mode"
                    checked={mode === 'FULL'}
                    onChange={() => setMode('FULL')}
                    className="accent-[#0A1F44]"
                  />
                  Pay Full Balance
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                  <input
                    type="radio"
                    name="payment-mode"
                    checked={mode === 'PARTIAL'}
                    onChange={() => setMode('PARTIAL')}
                    className="accent-[#0A1F44]"
                  />
                  Partial Payment
                </label>

                {mode === 'PARTIAL' && (
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={
                      (summary?.outstandingAmount || 0) / 100
                    }
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="Enter amount in JMD"
                  />
                )}

              </div>
            )}

            <div className="space-y-2">

              <Label>Payment Method</Label>

              <div className="flex items-center gap-3 rounded-lg border border-[#0A1F44] bg-blue-50 p-4">

                <CreditCard className="size-6 text-[#0A1F44]" />

                <div>
                  <p className="text-sm font-semibold">
                    Credit / Debit Card
                  </p>

                  <p className="text-xs text-gray-500">
                    Online payment unavailable
                  </p>
                </div>

              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              <ShieldCheck className="size-5 shrink-0" />

              <p>
                Online card payments are currently unavailable.
              </p>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <Button
              disabled
              className="h-11 w-full bg-[#FF6A00] font-semibold text-[#0A1F44] hover:bg-[#E05E00]"
            >
              Online payment unavailable
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={onClose}
            >
              Cancel
            </Button>

          </div>

      </DialogContent>
    </Dialog>
  );
}