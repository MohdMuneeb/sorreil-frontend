"use client";
import { downloadInvoicePdf } from "@/lib/invoicePdf";


import { useEffect, useState } from 'react';
import { Printer, CheckCircle2, ReceiptText } from 'lucide-react';

import { Button } from '@/components/portal-ui/button';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/portal-ui/dialog';

import {
  submitInvoice,
  approveAndPostInvoice,
  cancelInvoice,
  getInvoicePaymentSummary,
  calculateInvoiceTotal,
  chargeLabels,
} from '@/api/invoices.api';

import type {
  Invoice,
  InvoiceCharges,
  InvoicePaymentSummary,
} from '@/types/invoice';

import { api } from '@/lib/api';
import { getAdminToken } from '@/api/auth.api';
import { formatMoney } from '@/lib/paymentUtils';

interface Props {
  invoice: Invoice | null;
  onClose: () => void;
  onUpdated: () => void;
}

export default function InvoiceDetailsDialog({
  invoice,
  onClose,
  onUpdated,
}: Props) {

  const [payment, setPayment] = useState<InvoicePaymentSummary | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editForm, setEditForm] = useState(false);

  useEffect(() => {
    setPayment(null);
    setEditForm(false);
    setError('');

    if (!invoice) return;

    let active = true;

    getInvoicePaymentSummary(invoice)
      .then(summary => {
        if (active) setPayment(summary);
      })
      .catch(() => {
        if (active) setError('Unable to load payment summary.');
      });

    return () => {
      active = false;
    };
  }, [invoice]);

  if (!invoice) return null;

  const current = invoice;

  const totals = (Object.keys(chargeLabels) as (keyof InvoiceCharges)[])
    .map(key => ({
      label: chargeLabels[key],
      amount: current.packages.reduce(
        (sum, pkg) => sum + pkg.charges[key], 0
      ),
      discount: key === 'discount',
    }));

  async function handleAction(action: 'submit' | 'post' | 'cancel') {
    if (busy) return;
    setError('');
    setBusy(true);

    try {
      if (action === 'submit') {
        await submitInvoice(current.id);
      }

      if (action === 'post') {
        if (!window.confirm('Approve and post this invoice?')) return;
        await approveAndPostInvoice(current.id);
      }

      if (action === 'cancel') {
        if (!window.confirm('Cancel this invoice?')) return;
        await cancelInvoice(current.id);
      }

      onUpdated();

    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update invoice.');
    } finally {
      setBusy(false);
    }
  }

  async function saveDraft(data: FormData) {
    const token = getAdminToken();
    if (!token || busy) return;
    setBusy(true); setError("");
    try {
      const packageCharges = Object.fromEntries(current.packages.map(pkg => [pkg.packageId,
        Object.fromEntries(Object.keys(chargeLabels).map(key => [key, Number(data.get(pkg.packageId + key))]))]));
      await api("/admin/invoices/" + encodeURIComponent(current.id), { token, method: "PATCH", body: {
        exchangeRate: Number(data.get("exchangeRate")), notes: String(data.get("notes") ?? ""), packageCharges,
      } });
      setEditForm(false);
      onUpdated();
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Unable to edit invoice."); }
    finally { setBusy(false); }
  }


  function printInvoice() {
    const content = document.getElementById('invoice-print-content');

    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=900,height=800');

    if (!printWindow) {
      setError('Allow browser popups to print the invoice.');
      return;
    }

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #0A1F44;
              padding: 32px;
              font-size: 13px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
            }
            h1, h2, h3 { color: #0A1F44; }
            p { margin: 7px 0; }
          </style>
        </head>
        <body></body>
      </html>
    `);

    printWindow.document.body.appendChild(
      printWindow.document.importNode(content, true)
    );

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <Dialog open={!!invoice} onOpenChange={value => {
      if (!value) onClose();
    }}>
      <DialogContent className="sm:max-w-[850px] max-h-[92dvh] overflow-y-auto bg-white p-5 sm:p-6">

        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[#0A1F44]">
          <ReceiptText className="size-5" />
          Invoice Details
        </DialogTitle>

        <DialogDescription>
          Review package charges and invoice approval status.
        </DialogDescription>

        <div id="invoice-print-content" className="space-y-5 rounded-lg border p-5">

          <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
            <div>
              <h1 className="text-xl font-bold text-[#0A1F44]">
                SORREIL LOGISTICS
              </h1>

              <p className="text-xs text-gray-500">
                Freight Service Invoice
              </p>

              <p className="mt-2 text-sm font-bold text-orange-700">
                DEMO — NOT A REAL PAYMENT REQUEST
              </p>
            </div>

            <div className="text-right">
              <h2 className="font-bold">{current.id}</h2>
              <p className="text-sm">
                {current.status.replace(/_/g, ' ')}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(current.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500">Bill To</p>
              <p className="font-bold">{current.customerName}</p>
              <p>{current.mailboxId}</p>
              <p>{current.branch}, Jamaica</p>
            </div>

            <div>
              <p>Currency: JMD</p>
              <p>Exchange Rate: {current.exchangeRate}</p>
              <p>Packages: {current.packages.length}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="bg-gray-100">
                <tr>
                  {['Tracking ID', 'Description', 'Weight', 'Method', 'Amount'].map(label => (
                    <th key={label} className="p-3">{label}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {current.packages.map(pkg => (
                  <tr key={pkg.packageId} className="border-b">
                    <td className="p-3">{pkg.trackingNumber}</td>
                    <td className="p-3">{pkg.description}</td>
                    <td className="p-3">
                      {pkg.weightLb} LB / {pkg.weightKg.toFixed(2)} KG
                    </td>
                    <td className="p-3">{pkg.shippingMethod}</td>
                    <td className="p-3 font-medium">
                      {formatMoney(calculateInvoiceTotal(pkg.charges), 'JMD')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto max-w-sm space-y-2 text-sm">

            {totals.map(item => (
              <div key={item.label} className="flex justify-between gap-3">
                <span className="text-gray-600">{item.label}</span>

                <span>
                  {item.discount ? '-' : ''}
                  {formatMoney(item.amount, 'JMD')}
                </span>
              </div>
            ))}

            <div className="flex justify-between border-t pt-3 text-lg font-bold text-[#0A1F44]">
              <span>Total</span>
              <span>{formatMoney(current.total, 'JMD')}</span>
            </div>

            {payment && (
              <>
                <div className="flex justify-between text-green-700">
                  <span>Amount Paid / Advance Credit</span>
                  <span>{formatMoney(payment.paidAmount, 'JMD')}</span>
                </div>

                <div className="flex justify-between font-bold text-orange-700">
                  <span>Balance Due</span>
                  <span>{formatMoney(payment.outstandingAmount, 'JMD')}</span>
                </div>

                {payment.creditAmount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Excess Credit</span>
                    <span>{formatMoney(payment.creditAmount, 'JMD')}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {current.notes && (
            <div className="border-t pt-3 text-sm">
              <p className="font-semibold">Notes</p>
              <p>{current.notes}</p>
            </div>
          )}

          {current.approvedBy && (
            <p className="flex items-center gap-2 text-xs text-green-700">
              <CheckCircle2 className="size-4" />
              Approved by {current.approvedBy}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">

          <Button variant="outline" onClick={() => void downloadInvoicePdf(current).catch(() => window.alert("Unable to download the invoice."))}>Download PDF</Button>
          <Button variant="outline" onClick={printInvoice}>
            <Printer className="size-4" />
            Print
          </Button>

          {['DRAFT', 'PENDING_APPROVAL'].includes(current.status) && (
            <Button
              variant="outline"
              className="text-red-600"
              disabled={busy}
              onClick={() => void handleAction('cancel')}
            >
              Cancel Invoice
            </Button>
          )}

          {current.status === 'DRAFT' && (
            <Button
              className="bg-[#0A1F44] text-white"
              disabled={busy}
              onClick={() => void handleAction('submit')}
            >
              Submit for Approval
            </Button>
          )}

          {current.status === 'PENDING_APPROVAL' && (
            <Button
              className="bg-[#FF6A00] text-[#0A1F44]"
              disabled={busy}
              onClick={() => void handleAction('post')}
            >
              Approve & Post (Demo)
            </Button>
          )}

          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
        {current.status === "POSTED" && <p className="text-sm text-gray-600">Demo payment display only. Payments are unavailable in this release.</p>}
        {current.status === "DRAFT" && <div className="space-y-3 rounded-lg border p-4">
          <Button type="button" variant="outline" disabled={busy} onClick={() => setEditForm(value => !value)}>{editForm ? "Close draft editor" : "Edit draft"}</Button>
          {editForm && <form className="space-y-3" onSubmit={event => { event.preventDefault(); void saveDraft(new FormData(event.currentTarget)); }}>
            <label className="block">Exchange rate<input className="block rounded border p-2" name="exchangeRate" type="number" step="0.000001" min="0.000001" defaultValue={current.exchangeRate} required /></label>
            <label className="block">Notes<textarea name="notes" className="block w-full rounded border p-2" defaultValue={current.notes} /></label>
            {current.packages.map(pkg => <fieldset key={pkg.packageId} className="grid gap-2 border p-3 sm:grid-cols-2">
              <legend>{pkg.trackingNumber} · JMD cents</legend>
              {(Object.keys(chargeLabels) as (keyof InvoiceCharges)[]).map(key => <label key={key} className="text-sm">{chargeLabels[key]}
                <input name={pkg.packageId + key} type="number" step="1" min="0" max="100000000" defaultValue={pkg.charges[key]} className="block w-full rounded border p-2" required />
              </label>)}
            </fieldset>)}
            <Button type="submit" disabled={busy}>Save draft</Button>
          </form>}
        </div>}

      </DialogContent>
    </Dialog>
  );
}
