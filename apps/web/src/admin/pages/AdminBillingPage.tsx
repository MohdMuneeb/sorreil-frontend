"use client";


import { useCallback, useEffect, useState } from 'react';

import {
  ReceiptText,
  Clock3,
  CheckCircle2,
  Wallet,
  CircleDollarSign,
  Search,
  Plus,
  RefreshCw,
  Eye,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';

import CreateInvoiceDialog from '@/admin/components/CreateInvoiceDialog';
import InvoiceDetailsDialog from '@/admin/components/InvoiceDetailsDialog';

import {
  listInvoices,
  getInvoicePaymentSummary,
  listBillingCandidates,
  approvePackageForBilling,
  INVOICE_EVENT,
} from '@/api/invoices.api';

import { getPaymentPolicy, updatePaymentPolicy } from '@/api/paymentPolicy.api';
import type { PaymentPolicy } from '@/types/payment';
import { PAYMENT_EVENT } from '@/api/payments.api';

import type {
  Invoice,
  InvoicePaymentSummary,
} from '@/types/invoice';

import { formatMoney } from '@/lib/paymentUtils';

type Candidate = Awaited<
  ReturnType<typeof listBillingCandidates>
>[number];

type Filter =
  | 'ALL'
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'CANCELLED';

const filters: { label: string; value: Filter }[] = [
  { label: 'All Invoices', value: 'ALL' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Pending Approval', value: 'PENDING_APPROVAL' },
  { label: 'Unpaid', value: 'UNPAID' },
  { label: 'Partial Payment', value: 'PARTIALLY_PAID' },
  { label: 'Paid', value: 'PAID' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

function StatusBadge({ status }: { status: string }) {

  const color =
    status === 'PAID' || status === 'POSTED'
      ? 'bg-green-50 text-green-700'
      : status === 'PENDING_APPROVAL' || status === 'PARTIALLY_PAID'
        ? 'bg-amber-50 text-amber-700'
        : status === 'UNPAID' || status === 'CANCELLED'
          ? 'bg-red-50 text-red-700'
          : 'bg-gray-100 text-gray-700';

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${color}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export default function AdminBillingPage() {

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Record<string, InvoicePaymentSummary>>({});
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  const [filter, setFilter] = useState<Filter>('ALL');
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [date, setDate] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCandidates, setShowCandidates] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [policy, setPolicy] = useState<PaymentPolicy>();
  const [policyError, setPolicyError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const rows = await listInvoices();

      const [summaries, available] = await Promise.all([
        Promise.all(rows.map(invoice => getInvoicePaymentSummary(invoice))),
        listBillingCandidates(),
      ]);

      setInvoices(rows);

      setPayments(
        Object.fromEntries(
          summaries.map(summary => [summary.invoiceId, summary])
        )
      );

      setCandidates(available);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load billing data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    const reload = () => void refresh();

    window.addEventListener(INVOICE_EVENT, reload);
    window.addEventListener(PAYMENT_EVENT, reload);
    window.addEventListener('storage', reload);
    window.addEventListener('focus', reload);

    return () => {
      window.removeEventListener(INVOICE_EVENT, reload);
      window.removeEventListener(PAYMENT_EVENT, reload);
      window.removeEventListener('storage', reload);
      window.removeEventListener('focus', reload);
    };
  }, [refresh]);

  const posted = invoices.filter(invoice => invoice.status === 'POSTED');

  const pending = invoices.filter(
    invoice => invoice.status === 'PENDING_APPROVAL'
  );

  const paid = posted.filter(
    invoice => payments[invoice.id]?.status === 'PAID'
  );

  const unpaid = posted.filter(
    invoice => payments[invoice.id]?.status === 'UNPAID'
  );

  const partial = posted.filter(
    invoice => payments[invoice.id]?.status === 'PARTIALLY_PAID'
  );

  const outstanding = posted.reduce(
    (sum, invoice) =>
      sum + (payments[invoice.id]?.outstandingAmount || 0),
    0
  );

  const cards = [
    {
      label: 'Total Invoices',
      value: invoices.length,
      icon: ReceiptText,
      color: 'text-[#0A1F44] bg-blue-50',
    },
    {
      label: 'Pending Approval',
      value: pending.length,
      icon: Clock3,
      color: 'text-orange-600 bg-orange-50',
    },
    {
      label: 'Paid Invoices',
      value: paid.length,
      icon: CheckCircle2,
      color: 'text-green-700 bg-green-50',
    },
    {
      label: 'Unpaid Invoices',
      value: unpaid.length,
      icon: Wallet,
      color: 'text-red-600 bg-red-50',
    },
    {
      label: 'Partial Payments',
      value: partial.length,
      icon: CircleDollarSign,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Outstanding Balance',
      value: formatMoney(outstanding, 'JMD'),
      icon: Wallet,
      color: 'text-orange-600 bg-orange-50',
    },
  ];

  const branches = [...new Set(invoices.map(invoice => invoice.branch))];

  const filtered = invoices.filter(invoice => {

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      invoice.id,
      invoice.customerName,
      invoice.mailboxId,
      ...invoice.packages.map(pkg => pkg.trackingNumber),
    ].some(value => value.toLowerCase().includes(query));

    const matchesStatus =
      filter === 'ALL' ||
      invoice.status === filter ||
      (
        invoice.status === 'POSTED' &&
        payments[invoice.id]?.status === filter
      );

    const matchesBranch =
      branch === 'ALL' || invoice.branch === branch;

    const matchesDate =
      !date ||
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Jamaica',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(invoice.createdAt)) === date;

    return matchesSearch && matchesStatus && matchesBranch && matchesDate;
  });

  const selectedInvoice = invoices.find(
    invoice => invoice.id === selectedId
  ) || null;

  async function openPolicy() {
    setShowPolicy(true);
    setPolicyError("");
    try {
      setPolicy(await getPaymentPolicy());
    } catch (failure) {
      setPolicyError(failure instanceof Error ? failure.message : "Unable to load payment policy.");
    }
  }

  async function savePolicy() {
    if (!policy || savingPolicy) return;
    setSavingPolicy(true);
    setPolicyError("");
    try {
      setPolicy(await updatePaymentPolicy(policy));
      setShowPolicy(false);
    } catch (failure) {
      setPolicyError(failure instanceof Error ? failure.message : "Unable to save payment policy.");
    } finally {
      setSavingPolicy(false);
    }
  }

  async function approvePackage(id: string) {
    setError('');

    try {
      await approvePackageForBilling(id);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update package.');
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h1 className="text-2xl font-bold text-[#0A1F44]">
            Billing & Invoices
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage customer invoices, approvals and payment balances.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <Button variant="outline" onClick={() => showPolicy ? setShowPolicy(false) : void openPolicy()}>Payment Policy</Button>
          <Button variant="outline" onClick={() => void refresh()}>
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            className="bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            Create Invoice
          </Button>
        </div>
      </div>

      {showPolicy && (
        <section className="space-y-3 rounded-xl border bg-white p-4">
          <h2 className="font-semibold text-[#0A1F44]">Payment Policy</h2>
          {policyError && <p role="alert" className="text-sm text-red-700">{policyError}</p>}
          {policy ? (
            <form className="space-y-3 text-sm" onSubmit={event => { event.preventDefault(); void savePolicy(); }}>
              {([
                ["allowAdvancePayment", "Allow advance payment preference"],
                ["allowPartialPayment", "Allow partial payments"],
                ["requirePaymentBeforeRelease", "Require payment before release"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input type="checkbox" checked={policy[key]} disabled={savingPolicy} onChange={event => setPolicy({ ...policy, [key]: event.target.checked })} />
                  {label}
                </label>
              ))}
              <Button type="submit" disabled={savingPolicy}>{savingPolicy ? "Saving..." : "Save policy"}</Button>
            </form>
          ) : policyError ? <Button variant="outline" onClick={() => void openPolicy()}>Retry</Button> : <p role="status">Loading policy...</p>}
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">

        {cards.map(card => (
          <div
            key={card.label}
            className="rounded-xl border border-[#E2E2E2] bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">

              <span className="text-xs font-medium text-gray-600">
                {card.label}
              </span>

              <div className={`rounded-lg p-2 ${card.color}`}>
                <card.icon className="size-4" />
              </div>
            </div>

            <p className="mt-3 break-words text-xl font-bold text-[#0A1F44]">
              {loading ? '—' : card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h3 className="text-sm font-semibold text-[#0A1F44]">
              Billing Queue
            </h3>

            <p className="mt-1 text-xs text-amber-800">
              {candidates.filter(pkg => pkg.approved).length} ready for billing.

            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => setShowCandidates(value => !value)}
          >
            {showCandidates ? 'Hide Packages' : 'View Billing Queue'}
          </Button>
        </div>

        {showCandidates && (
          <div className="mt-4 space-y-2">

            {candidates.length === 0 && (
              <p className="rounded-lg bg-white p-4 text-sm text-gray-500">
                No dispatched packages available for billing.
              </p>
            )}

            {candidates.map(pkg => (
              <div
                key={pkg.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0A1F44]">
                    {pkg.customer} — {pkg.item}
                  </p>

                  <p className="text-xs text-gray-500">
                    {pkg.trackingId} · {pkg.branch} · {pkg.status}
                  </p>
                </div>

                {pkg.approved ? (
                  <span className="text-xs font-semibold text-green-700">
                    Ready for Billing
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void approvePackage(pkg.id)}
                  >
                    Approve for Billing
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white">

        <div className="flex gap-1 overflow-x-auto border-b px-4 pt-3">

          {filters.map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold ${
                filter === tab.value
                  ? 'border-[#FF6A00] text-[#0A1F44]'
                  : 'border-transparent text-gray-500 hover:text-[#0A1F44]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 border-b p-4">

          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-3 size-4 text-gray-400" />

            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search invoice, customer, mailbox or tracking..."
              className="h-10 pl-9"
            />
          </div>

          <select
            value={branch}
            onChange={e => setBranch(e.target.value)}
            className="h-10 rounded-md border bg-white px-3 text-sm"
          >
            <option value="ALL">All Branches</option>

            {branches.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <Input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="h-10 w-auto"
          />

          <Button
            variant="outline"
            onClick={() => {
              setSearch('');
              setBranch('ALL');
              setDate('');
              setFilter('ALL');
            }}
          >
            Clear Filters
          </Button>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1100px] text-left text-xs">

            <thead className="bg-[#F7F8FA] text-gray-600">
              <tr>
                {[
                  'Invoice ID',
                  'Customer / Mailbox',
                  'Branch',
                  'Packages',
                  'Invoice Total',
                  'Paid',
                  'Balance',
                  'Invoice Status',
                  'Payment Status',
                  'Date',
                  'Action',
                ].map(label => (
                  <th key={label} className="whitespace-nowrap px-4 py-3 font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {filtered.map(invoice => {
                const payment = payments[invoice.id];

                return (
                  <tr
                    key={invoice.id}
                    className="border-b last:border-b-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 font-bold text-[#0A1F44]">
                      {invoice.id}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold">{invoice.customerName}</p>
                      <p className="mt-1 text-gray-500">{invoice.mailboxId}</p>
                    </td>

                    <td className="px-4 py-4">{invoice.branch}</td>

                    <td className="px-4 py-4">{invoice.packages.length}</td>

                    <td className="whitespace-nowrap px-4 py-4 font-semibold">
                      {formatMoney(invoice.total, 'JMD')}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-green-700">
                      {payment ? formatMoney(payment.paidAmount, 'JMD') : '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-medium text-orange-700">
                      {invoice.status === 'POSTED' && payment
                        ? formatMoney(payment.outstandingAmount, 'JMD')
                        : '—'}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={invoice.status} />
                    </td>

                    <td className="px-4 py-4">
                      {invoice.status === 'POSTED' && payment
                        ? <StatusBadge status={payment.status} />
                        : <span className="text-gray-400">Not Due</span>}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {new Date(invoice.createdAt).toLocaleDateString('en-GB')}
                    </td>

                    <td className="px-4 py-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedId(invoice.id)}
                      >
                        <Eye className="size-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="p-12 text-center">

                    <ReceiptText className="mx-auto mb-3 size-10 text-gray-300" />

                    <h3 className="text-sm font-semibold text-[#0A1F44]">
                      {loading ? 'Loading invoices...' : 'No invoices found'}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Create an invoice or change your filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t px-4 py-3 text-xs text-gray-500">
          Showing {filtered.length} of {invoices.length} invoices
        </div>
      </div>

      <CreateInvoiceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={() => void refresh()}
      />

      <InvoiceDetailsDialog
        invoice={selectedInvoice}
        onClose={() => setSelectedId(null)}
        onUpdated={() => void refresh()}
      />
    </div>
  );
}
