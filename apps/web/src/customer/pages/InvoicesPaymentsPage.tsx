"use client";

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  ReceiptText,
  Wallet,
  CheckCircle2,
  Clock3,
  Search,
  Eye,
  CreditCard,
  Printer,
  RefreshCw,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';

import CustomerInvoiceDialog from
  '@/customer/components/CustomerInvoiceDialog';


import {
  listCustomerInvoices,
  getInvoicePaymentSummary,
  INVOICE_EVENT,
} from '@/api/invoices.api';

import {
  listCustomerPayments,
  PAYMENT_EVENT,
} from '@/api/payments.api';

import type {
  Invoice,
  InvoicePaymentSummary,
} from '@/types/invoice';

import type {
  PaymentTransaction,
} from '@/types/payment';

import { formatMoney } from '@/lib/paymentUtils';

import { getCurrentCustomer, getCustomerToken, AUTH_EVENT } from '@/api/auth.api';

type Tab =
  | 'ALL'
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'HISTORY';

const tabs: { label: string; value: Tab }[] = [
  { label: 'All Invoices', value: 'ALL' },
  { label: 'Unpaid', value: 'UNPAID' },
  { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
  { label: 'Paid', value: 'PAID' },
  { label: 'Payment History', value: 'HISTORY' },
];

function StatusBadge({ status }: { status: string }) {

  const color =
    status === 'PAID' || status === 'SUCCESSFUL'
      ? 'bg-green-50 text-green-700'
      : status === 'PARTIALLY_PAID' || status === 'PENDING'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-red-50 text-red-700';

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${color}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export default function InvoicesPaymentsPage({ invoiceId }: { invoiceId?: string }) {

  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const [summaries, setSummaries] =
    useState<Record<string, InvoicePaymentSummary>>({});

  const [transactions, setTransactions] =
    useState<PaymentTransaction[]>([]);

  const [tab, setTab] = useState<Tab>('ALL');
  const [search, setSearch] = useState('');

  const [viewId, setViewId] =
    useState<string | null>(invoiceId ?? null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {

    setLoading(true);
    setError('');

    try {

      const token = getCustomerToken();
      const customer = await getCurrentCustomer();
      if (!customer || !token) {
        setInvoices([]);
        setSummaries({});
        setTransactions([]);
        setViewId(null);
        return;
      }

      const rows = await listCustomerInvoices(customer.id, token);

      const [payments, history] = await Promise.all([
        Promise.all(rows.map(invoice => getInvoicePaymentSummary(invoice, token))),
        listCustomerPayments(),
      ]);

      if (getCustomerToken() !== token) return;
      setInvoices(rows);

      setSummaries(
        Object.fromEntries(
          payments.map(item => [item.invoiceId, item])
        )
      );

      setTransactions(history);

    } catch (e) {

      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load invoices.'
      );

    } finally {
      setLoading(false);
    }

  }, []);

  useEffect(() => {

    void refresh();

    const reload = () => void refresh();

    window.addEventListener(AUTH_EVENT, reload);
    window.addEventListener(INVOICE_EVENT, reload);
    window.addEventListener(PAYMENT_EVENT, reload);
    window.addEventListener('storage', reload);
    window.addEventListener('focus', reload);

    return () => {
      window.removeEventListener(AUTH_EVENT, reload);
      window.removeEventListener(INVOICE_EVENT, reload);
      window.removeEventListener(PAYMENT_EVENT, reload);
      window.removeEventListener('storage', reload);
      window.removeEventListener('focus', reload);
    };

  }, [refresh]);

  const totalOutstanding = invoices.reduce(
    (sum, invoice) =>
      sum + (summaries[invoice.id]?.outstandingAmount || 0),
    0
  );

  const totalPaid = invoices.reduce(
    (sum, invoice) =>
      sum + (summaries[invoice.id]?.paidAmount || 0),
    0
  );

  const unpaidCount = invoices.filter(
    invoice =>
      (summaries[invoice.id]?.outstandingAmount || 0) > 0
  ).length;

  const cards = [
    {
      label: 'Total Invoices',
      value: invoices.length,
      icon: ReceiptText,
      color: 'bg-blue-50 text-[#0A1F44]',
    },
    {
      label: 'Outstanding Balance',
      value: formatMoney(totalOutstanding, 'JMD'),
      icon: Wallet,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Paid Against Invoices',
      value: formatMoney(totalPaid, 'JMD'),
      icon: CheckCircle2,
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'Invoices With Balance',
      value: unpaidCount,
      icon: Clock3,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  const query = search.trim().toLowerCase();

  const filtered = invoices.filter(invoice => {

    const matchesSearch = [
      invoice.id,
      invoice.mailboxId,
      ...invoice.packages.map(pkg => pkg.trackingNumber),
      ...invoice.packages.map(pkg => pkg.description),
    ].some(value =>
      value.toLowerCase().includes(query)
    );

    const matchesStatus =
      tab === 'ALL' ||
      summaries[invoice.id]?.status === tab;

    return matchesSearch && matchesStatus;
  });

  const filteredTransactions = transactions.filter(item =>
    [
      item.id,
      item.reference,
      item.invoiceId || '',
      item.purpose,
      item.method,
      item.status,
    ].some(value =>
      value.toLowerCase().includes(query)
    )
  );

  const viewInvoice =
    invoices.find(item => item.id === viewId) || null;

  function printReceipt(transaction: PaymentTransaction) {

    const popup = window.open(
      '',
      '_blank',
      'width=700,height=700'
    );

    if (!popup) {
      setError('Please allow browser popups.');
      return;
    }

    const doc = popup.document;

    doc.title = 'Payment Receipt';

    doc.body.style.fontFamily = 'Arial, sans-serif';
    doc.body.style.padding = '35px';
    doc.body.style.color = '#0A1F44';

    const heading = doc.createElement('h1');

    heading.textContent = 'SORREIL LOGISTICS';

    doc.body.appendChild(heading);

    const title = doc.createElement('h2');

    title.textContent = 'Demo Payment Receipt';

    doc.body.appendChild(title);

    const details = [
      ['Receipt ID', transaction.id],
      ['Invoice', transaction.invoiceId || 'Advance Payment'],
      ['Customer', transaction.customerId],
      ['Amount', formatMoney(
        transaction.amount,
        transaction.currency
      )],
      ['Payment Method', transaction.method],
      ['Reference', transaction.reference],
      ['Status', transaction.status],
      ['Date', new Date(
        transaction.createdAt
      ).toLocaleString()],
      ['Notice', 'Demo transaction. No real money collected.'],
    ];

    details.forEach(([label, value]) => {

      const p = doc.createElement('p');

      p.textContent = `${label}: ${value}`;

      doc.body.appendChild(p);

    });

    popup.focus();
    popup.print();
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h1 className="text-2xl font-bold text-[#0A1F44]">
            Invoices & Payments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your shipping invoices and payment history.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void refresh()}
        >
          <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>

      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {cards.map(card => (
          <div
            key={card.label}
            className="rounded-xl border border-[#E2E2E2] bg-white p-4"
          >

            <div className="flex items-center justify-between gap-2">

              <p className="text-xs font-medium text-gray-600">
                {card.label}
              </p>

              <div className={`rounded-lg p-2 ${card.color}`}>
                <card.icon className="size-4" />
              </div>

            </div>

            <p className="mt-4 break-words text-lg font-bold text-[#0A1F44] sm:text-xl">
              {loading ? '—' : card.value}
            </p>

          </div>
        ))}

      </div>

      {totalOutstanding > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-orange-200 bg-orange-50 p-4">

          <div className="flex items-start gap-3">

            <Wallet className="mt-1 size-5 text-orange-600" />

            <div>
              <h3 className="text-sm font-semibold text-[#0A1F44]">
                You have outstanding invoices
              </h3>

              <p className="mt-1 text-xs text-gray-600">
                Review your invoices and complete any outstanding payments.
              </p>
            </div>

          </div>

          <p className="text-lg font-bold text-[#0A1F44]">
            {formatMoney(totalOutstanding, 'JMD')}
          </p>

        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white">

        <div className="flex gap-2 overflow-x-auto border-b px-4 pt-2">

          {tabs.map(item => (
            <button
              key={item.value}
              onClick={() => {
                setTab(item.value);
                setSearch('');
              }}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold ${
                tab === item.value
                  ? 'border-[#FF6A00] text-[#0A1F44]'
                  : 'border-transparent text-gray-500'
              }`}
            >
              {item.label}
            </button>
          ))}

        </div>

        <div className="border-b p-4">

          <div className="relative max-w-md">

            <Search className="absolute left-3 top-3 size-4 text-gray-400" />

            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={
                tab === 'HISTORY'
                  ? 'Search payment or reference...'
                  : 'Search invoice or tracking number...'
              }
              className="h-10 pl-9"
            />

          </div>

        </div>

        {tab !== 'HISTORY' ? (

          <>

            {/* Desktop invoice table */}

            <div className="hidden overflow-x-auto md:block">

              <table className="w-full min-w-[900px] text-left text-xs">

                <thead className="bg-[#F7F8FA] text-gray-600">

                  <tr>
                    {[
                      'Invoice',
                      'Date',
                      'Packages',
                      'Total',
                      'Paid',
                      'Balance Due',
                      'Status',
                      'Actions',
                    ].map(label => (
                      <th
                        key={label}
                        className="whitespace-nowrap px-4 py-3 font-semibold"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>

                </thead>

                <tbody>

                  {filtered.map(invoice => {

                    const payment = summaries[invoice.id];

                    return (
                      <tr
                        key={invoice.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >

                        <td className="px-4 py-4">

                          <button
                            onClick={() => setViewId(invoice.id)}
                            className="font-bold text-[#0A1F44] hover:underline"
                          >
                            {invoice.id}
                          </button>

                          <p className="mt-1 text-gray-500">
                            {invoice.branch}
                          </p>

                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {new Date(
                            invoice.postedAt || invoice.createdAt
                          ).toLocaleDateString('en-GB')}
                        </td>

                        <td className="px-4 py-4">
                          {invoice.packages.length}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-semibold">
                          {formatMoney(invoice.total, 'JMD')}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-green-700">
                          {payment
                            ? formatMoney(payment.paidAmount, 'JMD')
                            : '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-orange-700">
                          {payment
                            ? formatMoney(
                                payment.outstandingAmount,
                                'JMD'
                              )
                            : '—'}
                        </td>

                        <td className="px-4 py-4">
                          {payment && (
                            <StatusBadge status={payment.status} />
                          )}
                        </td>

                        <td className="px-4 py-4">

                          <div className="flex gap-2">

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setViewId(invoice.id)}
                            >
                              <Eye className="size-3.5" />
                              View
                            </Button>



                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>
              </table>
            </div>

            {/* Mobile invoice cards */}

            <div className="space-y-3 p-4 md:hidden">

              {filtered.map(invoice => {

                const payment = summaries[invoice.id];

                return (
                  <div
                    key={invoice.id}
                    className="space-y-3 rounded-lg border p-4"
                  >

                    <div className="flex items-center justify-between gap-2">

                      <p className="text-sm font-bold text-[#0A1F44]">
                        {invoice.id}
                      </p>

                      {payment && (
                        <StatusBadge status={payment.status} />
                      )}

                    </div>

                    <p className="text-xs text-gray-500">
                      {invoice.packages.length} package(s)
                      {' · '}
                      {invoice.branch}
                    </p>

                    <div className="space-y-2 border-t pt-3 text-sm">

                      <div className="flex justify-between">
                        <span>Invoice Total</span>
                        <span className="font-medium">
                          {formatMoney(invoice.total, 'JMD')}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span>Paid</span>
                        <span className="text-green-700">
                          {payment
                            ? formatMoney(payment.paidAmount, 'JMD')
                            : '—'}
                        </span>
                      </div>

                      <div className="flex justify-between font-bold text-[#0A1F44]">
                        <span>Balance Due</span>
                        <span>
                          {payment
                            ? formatMoney(
                                payment.outstandingAmount,
                                'JMD'
                              )
                            : '—'}
                        </span>
                      </div>

                    </div>

                    <div className="flex gap-2">

                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setViewId(invoice.id)}
                      >
                        View Invoice
                      </Button>



                    </div>

                  </div>
                );
              })}

            </div>

            {filtered.length === 0 && (
              <div className="p-12 text-center">

                <ReceiptText className="mx-auto mb-3 size-12 text-gray-300" />

                <h3 className="font-semibold text-[#0A1F44]">
                  {loading ? 'Loading invoices...' : 'No invoices found'}
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  Your approved shipping invoices will appear here.
                </p>

              </div>
            )}

          </>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-xs">

              <thead className="bg-[#F7F8FA] text-gray-600">

                <tr>
                  {[
                    'Payment Reference',
                    'Invoice',
                    'Date',
                    'Method',
                    'Amount',
                    'Status',
                    'Receipt',
                  ].map(label => (
                    <th key={label} className="px-4 py-3 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody>

                {filteredTransactions.map(item => (
                  <tr key={item.id} className="border-b last:border-0">

                    <td className="max-w-[230px] break-all px-4 py-4">

                      <p className="font-semibold text-[#0A1F44]">
                        {item.reference}
                      </p>

                      <p className="mt-1 text-gray-500">
                        {item.purpose === 'ADVANCE'
                          ? 'Advance Payment'
                          : 'Invoice Payment'}
                      </p>

                    </td>

                    <td className="px-4 py-4">
                      {item.invoiceId || '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {new Date(item.createdAt).toLocaleDateString('en-GB')}
                    </td>

                    <td className="px-4 py-4">
                      {item.method.replace(/_/g, ' ')}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-semibold">
                      {formatMoney(item.amount, item.currency)}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-4 py-4">

                      {item.status === 'SUCCESSFUL' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => printReceipt(item)}
                        >
                          <Printer className="size-3.5" />
                          Receipt
                        </Button>
                      )}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {filteredTransactions.length === 0 && (
              <div className="p-12 text-center">

                <CreditCard className="mx-auto mb-3 size-12 text-gray-300" />

                <h3 className="font-semibold text-[#0A1F44]">
                  No payment records found
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  Your payment transactions will appear here.
                </p>

              </div>
            )}

          </div>

        )}

      </div>

      <CustomerInvoiceDialog
        invoice={viewInvoice}
        payment={
          viewInvoice
            ? summaries[viewInvoice.id]
            : undefined
        }
        onClose={() => setViewId(null)}
      />


    </div>
  );
}