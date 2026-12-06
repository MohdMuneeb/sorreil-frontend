"use client";
import { downloadInvoicePdf } from "@/lib/invoicePdf";

import { Printer, ReceiptText } from 'lucide-react';

import { Button } from '@/components/portal-ui/button';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/portal-ui/dialog';

import type {
  Invoice,
  InvoiceCharges,
  InvoicePaymentSummary,
} from '@/types/invoice';

import {
  chargeLabels,
  calculateInvoiceTotal,
} from '@/api/invoices.api';

import { formatMoney } from '@/lib/paymentUtils';

interface Props {
  invoice: Invoice | null;
  payment?: InvoicePaymentSummary;
  onClose: () => void;
}

export default function CustomerInvoiceDialog({
  invoice,
  payment,
  onClose,
}: Props) {

  if (!invoice) return null;

  const current = invoice;

  function printInvoice() {
    const content = document.getElementById(
      'customer-invoice-print'
    );

    if (!content) return;

    const popup = window.open(
      '',
      '_blank',
      'width=900,height=800'
    );

    if (!popup) {
      window.alert('Please allow browser popups.');
      return;
    }

    popup.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shipping Invoice</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 35px;
              color: #0A1F44;
              font-size: 14px;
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
            p { margin: 8px 0; }
          </style>
        </head>
        <body></body>
      </html>
    `);

    popup.document.body.appendChild(
      popup.document.importNode(content, true)
    );

    popup.document.close();
    popup.focus();
    popup.print();
  }

  return (
    <Dialog
      open={!!invoice}
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[800px] max-h-[92dvh] overflow-y-auto bg-white p-5 sm:p-6">

        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[#0A1F44]">
          <ReceiptText className="size-5" />
          Invoice Details
        </DialogTitle>

        <DialogDescription>
          View your shipping charges and payment balance.
        </DialogDescription>

        <div
          id="customer-invoice-print"
          className="space-y-5 rounded-xl border p-4 sm:p-6"
        >

          <div className="flex flex-wrap justify-between gap-4 border-b pb-5">

            <div>
              <h1 className="text-xl font-bold text-[#0A1F44]">
                SORREIL LOGISTICS
              </h1>

              <p className="text-xs text-gray-500">
                Freight Service Invoice
              </p>

              {current.demo && (
                <p className="mt-2 text-xs font-semibold text-orange-700">
                  DEMO INVOICE — NO REAL PAYMENT REQUIRED
                </p>
              )}
            </div>

            <div className="text-sm">
              <p className="font-bold">{current.id}</p>

              <p className="text-gray-500">
                {new Date(
                  current.postedAt || current.createdAt
                ).toLocaleDateString('en-GB')}
              </p>

              <p className="mt-1 font-semibold">
                {payment?.status.replace(/_/g, ' ') || 'Loading'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">

            <div>
              <p className="text-xs text-gray-500">
                Billed To
              </p>

              <p className="font-semibold">
                {current.customerName}
              </p>

              <p>{current.mailboxId}</p>
              <p>{current.branch}, Jamaica</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Invoice Information
              </p>

              <p>Currency: JMD</p>
              <p>Packages: {current.packages.length}</p>
              <p>Exchange Rate: {current.exchangeRate}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs">

              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3">Package</th>
                  <th className="p-3">Tracking ID</th>
                  <th className="p-3">Weight</th>
                  <th className="p-3">Amount</th>
                </tr>
              </thead>

              <tbody>
                {current.packages.map(pkg => (
                  <tr key={pkg.packageId} className="border-b">

                    <td className="p-3">
                      <p className="font-medium">
                        {pkg.description}
                      </p>

                      <p className="text-gray-500">
                        {pkg.shippingMethod} Freight
                      </p>
                    </td>

                    <td className="p-3">
                      {pkg.trackingNumber}
                    </td>

                    <td className="p-3">
                      {pkg.weightLb} LB
                    </td>

                    <td className="whitespace-nowrap p-3">
                      {formatMoney(
                        calculateInvoiceTotal(pkg.charges),
                        'JMD'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto max-w-sm space-y-3 text-sm">

            <h3 className="font-bold text-[#0A1F44]">
              Charge Breakdown
            </h3>

            {(Object.keys(chargeLabels) as (keyof InvoiceCharges)[])
              .map(key => {

                const amount = current.packages.reduce(
                  (sum, pkg) => sum + pkg.charges[key],
                  0
                );

                return (
                  <div
                    key={key}
                    className="flex justify-between gap-3"
                  >
                    <span className="text-gray-600">
                      {chargeLabels[key]}
                    </span>

                    <span>
                      {key === 'discount' && amount > 0 ? '-' : ''}
                      {formatMoney(amount, 'JMD')}
                    </span>
                  </div>
                );
              })}

            <div className="flex justify-between border-t pt-3 font-bold">
              <span>Invoice Total</span>

              <span>
                {formatMoney(current.total, 'JMD')}
              </span>
            </div>

            {payment && (
              <>
                <div className="flex justify-between text-green-700">
                  <span>Paid / Advance Credit</span>

                  <span>
                    {formatMoney(payment.paidAmount, 'JMD')}
                  </span>
                </div>

                {payment.creditAmount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Excess Credit</span>

                    <span>
                      {formatMoney(payment.creditAmount, 'JMD')}
                    </span>
                  </div>
                )}

                <div className="flex justify-between rounded-lg bg-[#F2F2F2] p-3 font-bold text-[#0A1F44]">
                  <span>Balance Due</span>

                  <span>
                    {formatMoney(
                      payment.outstandingAmount,
                      'JMD'
                    )}
                  </span>
                </div>
              </>
            )}
          </div>

          {current.notes && (
            <div className="border-t pt-3 text-sm">
              <p className="font-semibold">Notes</p>
              <p>{current.notes}</p>
            </div>
          )}

        </div>

        <div className="flex flex-wrap justify-end gap-2">

          <Button variant="outline" onClick={() => void downloadInvoicePdf(current).catch(() => window.alert("Unable to download the invoice."))}>Download PDF</Button>
          <Button variant="outline" onClick={printInvoice}>
            <Printer className="size-4" />
            Print
          </Button>


          <Button variant="outline" onClick={onClose}>
            Close
          </Button>

        </div>
      </DialogContent>
    </Dialog>
  );
}