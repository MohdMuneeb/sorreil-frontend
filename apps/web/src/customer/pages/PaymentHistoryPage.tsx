"use client";

import { useEffect, useState } from 'react';
import { CreditCard, ReceiptText, Wallet, Search } from 'lucide-react';
import Link from "next/link";
import { Input } from '@/components/portal-ui/input';
import { listCustomerPayments, PAYMENT_EVENT } from '@/api/payments.api';
import { formatMoney } from '@/lib/paymentUtils';
import type { PaymentTransaction } from '@/types/payment';

export default function PaymentHistoryPage() {
    const [payments, setPayments] = useState<PaymentTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await listCustomerPayments();

                if (active) {
                    setPayments(data);
                    setError('');
                }
            } catch {
                if (active) setError('Unable to load payments.');
            } finally {
                if (active) setLoading(false);
            }
        };

        load();

        window.addEventListener(PAYMENT_EVENT, load);
        window.addEventListener('storage', load);
        window.addEventListener('focus', load);

        return () => {
            active = false;
            window.removeEventListener(PAYMENT_EVENT, load);
            window.removeEventListener('storage', load);
            window.removeEventListener('focus', load);
        };
    }, []);

    const successful = payments.filter(
        p => p.status === 'SUCCESSFUL'
    );

    const totalPaid = successful
        .filter(p => p.currency === 'USD')
        .reduce((sum, p) => sum + p.amount, 0);

    const advancePaid = successful
        .filter(p => p.purpose === 'ADVANCE' && p.currency === 'USD')
        .reduce((sum, p) => sum + p.amount, 0);

    const filtered = payments.filter(p =>
        `${p.id} ${p.packageId} ${p.reference} ${p.status} ${p.purpose}`
            .toLowerCase()
            .includes(search.toLowerCase().trim())
    );

    const cards = [
        {
            label: 'Total Payments (USD)',
            value: formatMoney(totalPaid),
            Icon: Wallet
        },
        {
            label: 'Advance Payments (USD)',
            value: formatMoney(advancePaid),
            Icon: CreditCard
        },
        {
            label: 'Successful Transactions',
            value: successful.length,
            Icon: ReceiptText
        }
    ];

    return (
        <main className="mx-auto w-full max-w-6xl space-y-5 p-4 pb-24 sm:p-6">

            <div>
                <h1 className="text-2xl font-bold text-[#0A1F44]">
                    Payment History
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    View and manage your payment transactions.
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                {cards.map(({ label, value, Icon }) => (
                    <div key={label}
                        className="rounded-[10px] border bg-white p-4">

                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-gray-500">
                                {label}
                            </p>
                            <Icon size={20} className="text-[#0A1F44]" />
                        </div>

                        <p className="mt-3 text-xl font-bold text-[#0A1F44]">
                            {loading ? '—' : error ? 'Unavailable' : value}
                        </p>
                    </div>
                ))}
            </div>

            <section className="overflow-hidden rounded-[10px] border bg-white">

                <div className="border-b bg-[#F8F8F8] p-4">
                    <div className="relative max-w-md">
                        <Search size={17}
                            className="absolute left-3 top-3 text-gray-500" />

                        <Input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search transactions..."
                            className="h-10 bg-white pl-10"
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="p-8 text-center">Loading payments...</p>
                ) : error ? (
                    <p className="p-8 text-center text-red-600">{error}</p>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 p-10">
                        <ReceiptText size={32} className="text-gray-400" />
                        <h3 className="font-semibold text-[#0A1F44]">
                            No payments found
                        </h3>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">

                            <thead className="border-b bg-[#F8F8F8] text-xs">
                                <tr>
                                    {[
                                        'Transaction',
                                        'Package',
                                        'Date',
                                        'Purpose',
                                        'Amount',
                                        'Method',
                                        'Status'
                                    ].map(h => (
                                        <th key={h}
                                            className="whitespace-nowrap p-3">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {filtered.map(p => (
                                    <tr key={p.id} className="hover:bg-gray-50">

                                        <td className="p-3 text-xs">
                                            {p.reference}
                                        </td>

                                        <td className="p-3">
                                            <Link
                                                href={`/customer/packages/${p.packageId}`}
                                                className="font-semibold text-[#0A1F44] hover:underline">
                                                View Package
                                            </Link>
                                        </td>

                                        <td className="whitespace-nowrap p-3">
                                            {new Date(p.createdAt)
                                                .toLocaleDateString('en-GB')}
                                        </td>

                                        <td className="p-3">
                                            {p.purpose === 'ADVANCE'
                                                ? 'Advance Payment'
                                                : 'Invoice Payment'}
                                        </td>

                                        <td className="whitespace-nowrap p-3 font-semibold">
                                            {formatMoney(p.amount, p.currency)}
                                        </td>

                                        <td className="p-3">
                                            {p.method.replace(/_/g, ' ')}
                                        </td>

                                        <td className="p-3">
                                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                                p.status === 'SUCCESSFUL'
                                                    ? 'bg-green-100 text-green-700'
                                                    : p.status === 'FAILED'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {p.status}
                                            </span>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}