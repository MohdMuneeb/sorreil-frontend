"use client";


import { useEffect, useState } from 'react';
import { ReceiptText, AlertTriangle } from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Label } from '@/components/portal-ui/label';
import { Textarea } from '@/components/portal-ui/textarea';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/portal-ui/dialog';

import {
  listBillingEligiblePackages,
  createInvoice,
  chargeLabels,
  calculateInvoiceTotal,
} from '@/api/invoices.api';

import type { InvoiceCharges } from '@/types/invoice';
import { formatMoney, toMinorUnits } from '@/lib/paymentUtils';

type Candidate = Awaited<
  ReturnType<typeof listBillingEligiblePackages>
>[number];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

const emptyCharges: InvoiceCharges = {
  freight: 0,
  serviceDuty: 0,
  processingFee: 0,
  handlingFee: 0,
  missingInvoiceFee: 0,
  unknownPackageFee: 0,
  storageFee: 0,
  discount: 0,
};

export default function CreateInvoiceDialog({
  open,
  onOpenChange,
  onCreated,
}: Props) {

  const [packages, setPackages] = useState<Candidate[]>([]);
  const [customer, setCustomer] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [rate, setRate] = useState('');
  const [charges, setCharges] = useState<Record<string, InvoiceCharges>>({});
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    let active = true;

    setCustomer('');
    setSelected([]);
    setRate('');
    setCharges({});
    setNotes('');
    setError('');
    setPackages([]);
    setLoading(true);

    listBillingEligiblePackages()
      .then(rows => {
        if (active) setPackages(rows);
      })
      .catch(() => {
        if (active) setError('Unable to load packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  const customers = Array.from(
    new Map(
      packages.map(pkg => [pkg.customerId, pkg])
    ).values()
  );

  const customerPackages = packages.filter(
    pkg => pkg.customerId === customer
  );

  const selectedPackages = customerPackages.filter(
    pkg => selected.includes(pkg.id)
  );

  function initialCharges(pkg: Candidate, exchangeRate: number) {
    return {
      ...emptyCharges,
      freight: toMinorUnits(pkg.freightUSD * exchangeRate),
      handlingFee: toMinorUnits(pkg.handlingUSD * exchangeRate),
    };
  }

  function changeRate(value: string) {
    setRate(value);

    const exchangeRate = Number(value);

    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) return;

    setCharges(previous => {
      const next = { ...previous };

      selectedPackages.forEach(pkg => {
        next[pkg.id] = {
          ...emptyCharges,
          ...previous[pkg.id],
          freight: toMinorUnits(pkg.freightUSD * exchangeRate),
          handlingFee: toMinorUnits(pkg.handlingUSD * exchangeRate),
        };
      });

      return next;
    });
  }

  function togglePackage(pkg: Candidate) {
    setError('');

    if (selected.includes(pkg.id)) {
      setSelected(previous => previous.filter(id => id !== pkg.id));
      return;
    }

    const exchangeRate = Number(rate);

    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      setError('Enter the exchange rate first.');
      return;
    }

    const first = selectedPackages[0];

    if (first && (
      first.mailbox !== pkg.mailbox ||
      first.branch !== pkg.branch
    )) {
      setError('Packages must belong to the same mailbox and branch.');
      return;
    }

    setSelected(previous => [...previous, pkg.id]);

    setCharges(previous => ({
      ...previous,
      [pkg.id]: initialCharges(pkg, exchangeRate),
    }));
  }

  function updateCharge(
    packageId: string,
    key: keyof InvoiceCharges,
    value: string
  ) {
    setCharges(previous => ({
      ...previous,
      [packageId]: {
        ...previous[packageId],
        [key]: toMinorUnits(Number(value)),
      },
    }));
  }

  const total = selected.reduce(
    (sum, id) =>
      sum + calculateInvoiceTotal(charges[id] || emptyCharges),
    0
  );

  async function handleCreate() {
    if (saving) return;

    setSaving(true);
    setError('');

    try {
      await createInvoice({
        customerId: customer,
        packageIds: selected,
        exchangeRate: Number(rate),
        packageCharges: charges,
        notes,
      });

      onCreated();
      onOpenChange(false);

    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to create invoice.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={value => {
        if (!saving) onOpenChange(value);
      }}
    >
      <DialogContent className="sm:max-w-[900px] max-h-[92dvh] overflow-y-auto bg-white p-5 sm:p-6">

        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[#0A1F44]">
          <ReceiptText className="size-5" />
          Create Invoice
        </DialogTitle>

        <DialogDescription>
          Select customer packages and review freight service charges.
        </DialogDescription>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Demo billing only. Production invoices require Jamaica manager approval.
        </div>

        <form
          className="space-y-5"
          onSubmit={e => {
            e.preventDefault();
            handleCreate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">

            <div className="space-y-2">
              <Label>Select Customer</Label>

              <select
                className="h-11 w-full rounded-lg border bg-white px-3 text-sm"
                value={customer}
                disabled={loading || saving}
                onChange={e => {
                  setCustomer(e.target.value);
                  setSelected([]);
                  setCharges({});
                }}
                required
              >
                <option value="">
                  {loading ? 'Loading...' : 'Select customer'}
                </option>

                {customers.map(pkg => (
                  <option key={pkg.customerId} value={pkg.customerId}>
                    {pkg.customer} - {pkg.mailbox}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Exchange Rate (1 USD = JMD)</Label>

              <Input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter approved exchange rate"
                value={rate}
                onChange={e => changeRate(e.target.value)}
                required
              />

              <p className="text-xs text-gray-500">
                Invoice currency: Jamaican Dollar (JMD)
              </p>
            </div>
          </div>

          {!loading && packages.length === 0 && (
            <div className="rounded-lg border bg-gray-50 p-5 text-center text-sm text-gray-500">
              No billing-approved packages available.
            </div>
          )}

          {customer && (
            <div className="space-y-2">
              <Label>Select Packages</Label>

              {customerPackages.map(pkg => (
                <label
                  key={pkg.id}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    className="mt-1 accent-[#0A1F44]"
                    checked={selected.includes(pkg.id)}
                    onChange={() => togglePackage(pkg)}
                  />

                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#0A1F44]">
                      {pkg.item}
                    </p>

                    <p className="text-xs text-gray-500">
                      {pkg.trackingId} · {pkg.method} · {pkg.weight} LB
                      {' / '}{(pkg.weight * 0.45359237).toFixed(2)} KG
                    </p>

                    {pkg.declaredValue > 100 && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-amber-700">
                        <AlertTriangle className="size-3" />
                        Declared value above USD 100. Review customs charges.
                      </p>
                    )}
                  </div>

                  <span className="text-xs font-medium">
                    {pkg.branch}
                  </span>
                </label>
              ))}
            </div>
          )}

          {selectedPackages.map(pkg => (
            <div key={pkg.id} className="space-y-4 rounded-lg border p-4">

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-[#0A1F44]">
                    {pkg.item}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {pkg.trackingId}
                  </p>
                </div>

                <span className="font-bold text-[#0A1F44]">
                  {formatMoney(
                    calculateInvoiceTotal(charges[pkg.id] || emptyCharges),
                    'JMD'
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                {(Object.keys(chargeLabels) as (keyof InvoiceCharges)[])
                  .map(key => (
                    <div key={key} className="space-y-1">
                      <Label className="text-xs">
                        {chargeLabels[key]}
                      </Label>

                      <div className="flex items-center gap-1 rounded-md border px-2">
                        <span className="text-xs text-gray-500">J$</span>

                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={(charges[pkg.id]?.[key] || 0) / 100}
                          onChange={e =>
                            updateCharge(pkg.id, key, e.target.value)
                          }
                          className="border-0 shadow-none"
                          required
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}

          <div className="space-y-2">
            <Label>Invoice Notes</Label>

            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Additional billing instructions..."
            />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-[#0A1F44] p-4 text-white">
            <div>
              <p className="text-xs text-gray-300">
                {selected.length} package(s)
              </p>
              <p className="font-semibold">Grand Total</p>
            </div>

            <p className="text-xl font-bold">
              {formatMoney(total, 'JMD')}
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={saving || !selected.length || Number(rate) <= 0}
              className="bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]"
            >
              {saving ? 'Creating...' : 'Create Draft Invoice'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
