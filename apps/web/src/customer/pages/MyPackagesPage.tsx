"use client";

import { useEffect, useState, type ReactNode } from 'react';
import { Package, Warehouse, Truck, CircleAlert, ReceiptText, Search, SearchX, CloudOff, Copy, Check, Plane, Ship } from 'lucide-react';
import Link from "next/link";
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { listCustomerPackages } from '@/api/packages.api';
import PackagePaymentInfo from '@/components/shared/payments/PackagePaymentInfo';
import { PAYMENT_EVENT } from '@/api/payments.api';
import { INVOICE_EVENT } from '@/api/invoices.api';
import type { CustomerPackagesResponse, CustomerPackage, PackageFilter } from '@/types/package';
import PackagesEmptyState from '@/customer/components/PackagesEmptyState';

const metrics = [['total', 'Total Packages', Package, 'all'], ['atUsaWarehouse', 'At USA Warehouse', Warehouse, 'usa'], ['inTransit', 'In Transit', Truck, 'transit'], ['actionRequired', 'Action Required', CircleAlert, 'action']] as const;
const tabs = [['all', 'All Packages'], ['usa', 'At USA Warehouse'], ['transit', 'In Transit'], ['jamaica', 'In Jamaica'], ['action', 'Action Required'], ['completed', 'Completed']] as const;

// ---------- Styles ----------
const selectStyle = 'h-10 cursor-pointer rounded-lg border border-[#E2E2E2] bg-white px-3 text-[13px] font-medium text-[#0A1F44] shadow-sm outline-none transition hover:border-[#C9CED8] focus-visible:ring-2 focus-visible:ring-[#0A1F44]/20';
const buttonBase = 'inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg px-4 text-xs font-semibold shadow-sm transition';
const metricTone = {
    all: 'bg-[#EEF1F7] text-[#0A1F44]',
    usa: 'bg-[#EEF1F7] text-[#0A1F44]',
    transit: 'bg-[#DBEAFE] text-[#1D4ED8]',
    action: 'bg-[#FEF3C7] text-[#B45309]',
} as const;


function PackageAction({ p }: { p: CustomerPackage }) {
    if (p.actionRequired && p.invoiceId) return <Link className={`${buttonBase} bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]`} href={`/customer/invoices/${p.invoiceId}`}>View Invoice</Link>;
    return <Link className={`${buttonBase} border border-[#0A1F44] bg-white text-[#0A1F44] hover:bg-[#0A1F44] hover:text-white`} href={p.stage === 'transit' ? `/customer/tracking?id=${encodeURIComponent(p.trackingNumber)}` : `/customer/packages/${p.id}`}>{p.stage === 'transit' ? 'Track Package' : 'View Details'}</Link>;
}

function PackageName({ p }: { p: CustomerPackage }) {
    return (
        <Link href={`/customer/packages/${p.id}`} className="group flex min-w-0 items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#0A1F44] text-white shadow-sm">
                <Package size={22} />
            </span>
            <span className="min-w-0">
                <span className="block truncate text-base font-bold capitalize text-[#0A1F44] group-hover:underline">{p.product}</span>
                <span className="block text-xs font-medium text-[#5D5F5F]">{p.collectedDate ? `Collected ${p.collectedDate}` : p.retailer}</span>
                <span className="block max-w-[200px] truncate font-mono text-[11px] text-[#8A8D91] sm:max-w-xs" title={p.id}>{p.id}</span>
            </span>
        </Link>
    );
}

function Status({ p }: { p: CustomerPackage }) {
    const color = p.actionRequired ? 'bg-[#FEF3C7] text-[#78350F]' : p.stage === 'transit' ? 'bg-[#DBEAFE] text-[#1E3A8A]' : p.stage === 'completed' ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#F2F2F2] text-[#5D5F5F]';
    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${color}`}>
            <span className="size-1.5 rounded-full bg-current" />
            {p.status}
        </span>
    );
}

function Charges({ p }: { p: CustomerPackage }) {
    const currency =
        p.chargeType === 'Estimated'
            ? 'USD'
            : 'JMD';

    return (
        <div>
            <div className="whitespace-nowrap font-mono text-base font-bold text-[#0A1F44]">
                {currency} {p.charges.toFixed(2)}
            </div>
            <div
                className={`text-xs font-medium ${p.chargeType === 'Paid'
                    ? 'text-[#15803D]'
                    : p.actionRequired
                        ? 'text-[#B45309]'
                        : 'text-[#5D5F5F]'
                    }`}
            >
                {p.chargeType}
            </div>
        </div>
    );
}

function Tracking({ p }: { p: CustomerPackage }) {
    const [copied, setCopied] = useState(false);
    const [failed, setFailed] = useState(false);

    return (
        <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 truncate font-mono text-[13px] font-medium text-[#0A1F44]" title={p.trackingNumber}>{p.trackingNumber}</span>
                <button
                    type="button"
                    aria-label={`Copy ${p.trackingNumber}`}
                    className="shrink-0 rounded-md border border-[#E2E2E2] bg-white p-1.5 text-[#0A1F44] transition hover:bg-[#F2F2F2]"
                    onClick={async () => {
                        try {
                            await navigator.clipboard.writeText(p.trackingNumber);
                            setCopied(true);
                            setFailed(false);
                            setTimeout(() => setCopied(false), 1200);
                        } catch {
                            setFailed(true);
                        }
                    }}
                >
                    {copied ? <Check size={14} className="text-[#15803D]" /> : <Copy size={14} />}
                </button>
            </div>
            {failed && <span role="alert" className="text-xs text-red-700">Copy failed</span>}
        </div>
    );
}

function Method({ p }: { p: CustomerPackage }) {
    const Icon = p.method === 'Air Freight' ? Plane : Ship;
    return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0A1F44]"><Icon size={16} />{p.method}</span>;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0 bg-white p-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#8A8D91]">{label}</p>
            {children}
        </div>
    );
}

function PackageCard({ p }: { p: CustomerPackage }) {
    return (
        <article className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white text-[13px] shadow-sm transition hover:border-[#C9CED8] hover:shadow-md">
            {/* Header */}
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <PackageName p={p} />
                <div className="shrink-0"><Status p={p} /></div>
            </div>

            {/* Tracking strip */}
            <div className="flex min-w-0 flex-col gap-1 border-t border-[#EEEEEE] bg-[#F8F9FB] px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                <span className="shrink-0 text-xs font-semibold text-[#5D5F5F]">Tracking Number</span>
                <Tracking p={p} />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 gap-px border-y border-[#EEEEEE] bg-[#EEEEEE] min-[400px]:grid-cols-2 lg:grid-cols-4">
                <Detail label="Shipping Method"><Method p={p} /></Detail>
                <Detail label="Weight"><span className="font-mono text-base font-bold text-[#0A1F44]">{p.weight.toFixed(1)} lbs</span></Detail>
                <Detail label="Charges"><Charges p={p} /></Detail>
                <Detail label="Payment Status"><PackagePaymentInfo packageId={p.id} /></Detail>
            </div>

            {/* Footer */}
            <div className="flex justify-end px-4 py-3">
                <PackageAction p={p} />
            </div>
        </article>
    );
}

export default function MyPackagesPage() {
    const [data, setData] = useState<CustomerPackagesResponse | null>(null);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    const [filter, setFilter] = useState<PackageFilter>('all');
    const [search, setSearch] = useState('');
    const [method, setMethod] = useState('all');

    useEffect(() => {
        let active = true;
        let requestId = 0;

        setData(null);
        setError(false);

        const refresh = async () => {
            const currentRequest = ++requestId;

            try {
                const result = await listCustomerPackages();

                if (active && currentRequest === requestId) {
                    setData(result);
                    setError(false);
                }
            } catch {
                if (active && currentRequest === requestId) {
                    setError(true);
                }
            }
        };

        void refresh();

        window.addEventListener(PAYMENT_EVENT, refresh);
        window.addEventListener(INVOICE_EVENT, refresh);
        window.addEventListener('storage', refresh);
        window.addEventListener('focus', refresh);

        return () => {
            active = false;

            window.removeEventListener(PAYMENT_EVENT, refresh);
            window.removeEventListener(INVOICE_EVENT, refresh);
            window.removeEventListener('storage', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, [retry]);

    const rows = (data?.items ?? []).filter(p =>
        (
            filter === 'all'
                ? p.stage !== 'completed'
                : filter === 'action'
                    ? p.actionRequired
                    : p.stage === filter
        ) &&
        (method === 'all' || p.method === method) &&
        `${p.product} ${p.id} ${p.trackingNumber} ${p.retailer} ${p.preAlertId ?? ''} ${p.retailerTracking ?? ''}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    const awaiting = data?.items.filter(p => p.actionRequired && p.status === 'Awaiting Payment') ?? [];
    const loading = !data && !error;
    const failed = error;

    return (
        <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-6 p-4 pb-24 text-[#1A1C1C] sm:p-6 lg:pb-8">
            {/* Page header */}
            <section>
                <h1 className="text-2xl font-bold leading-8 tracking-[-0.4px] text-[#0A1F44] sm:text-[28px]">My Packages</h1>
                <p className="mt-1 text-sm text-[#5D5F5F]">Track and manage your packages in one place.</p>
            </section>

            {/* Summary cards */}
            <section aria-label="Package summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {metrics.map(([key, label, Icon, value]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setFilter(value)}
                        aria-pressed={filter === value}
                        className={`flex min-w-0 flex-col-reverse items-start gap-3 rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center sm:justify-between ${filter === value ? 'border-[#0A1F44] ring-1 ring-[#0A1F44]' : 'border-[#E2E2E2]'}`}
                    >
                        <span className="min-w-0">
                            <span className="block text-xs font-semibold text-[#5D5F5F]">{label}</span>
                            <span className="mt-1 block text-[28px] font-bold leading-9 text-[#0A1F44]">{loading || failed ? '—' : data?.summary[key] ?? 0}</span>
                        </span>
                        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${metricTone[value]}`}>
                            <Icon size={22} />
                        </span>
                    </button>
                ))}
            </section>

            {!loading && !failed && data?.items.length === 0 ? <PackagesEmptyState /> : <>
                {/* Payment alert */}
                {!loading && !failed && awaiting.length > 0 && (
                    <section className="flex flex-col justify-between gap-3 rounded-xl border border-[#F5D08A] border-l-4 border-l-[#B45309] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3 text-[13px] text-[#78350F]">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]"><ReceiptText size={20} /></span>
                            <div>
                                <strong className="text-sm">You have {awaiting.length} package{awaiting.length === 1 ? '' : 's'} awaiting payment.</strong>
                                <p>Review your final invoice to continue.</p>
                            </div>
                        </div>
                        <Link className={`${buttonBase} bg-[#0A1F44] text-white hover:bg-[#14305F]`} href={`/customer/packages/${awaiting[0].id}`}>View Package</Link>
                    </section>
                )}

                <section className="flex min-w-0 flex-col gap-4">
                    {/* Filter toolbar */}
                    <div className="min-w-0 space-y-3 rounded-xl border border-[#E2E2E2] bg-white p-3 shadow-sm">
                        <div className="flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-lg bg-[#F3F4F6] p-1" aria-label="Package status">
                            {tabs.map(([v, label]) => (
                                <button
                                    key={v}
                                    type="button"
                                    aria-pressed={filter === v}
                                    onClick={() => setFilter(v)}
                                    className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition ${filter === v ? 'bg-white text-[#0A1F44] shadow-sm ring-1 ring-[#FF6A00]/40' : 'text-[#5D5F5F] hover:text-[#0A1F44]'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col gap-2 md:flex-row md:items-center">
                            <div className="relative min-w-0 flex-1">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5D5F5F]" />
                                <Input aria-label="Search packages" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search packages..." className="h-10 rounded-lg border-[#E2E2E2] bg-white pl-10 text-[13px] shadow-sm" />
                            </div>
                            <select aria-label="Additional status filter" className={selectStyle} value={filter === 'ready' || filter === 'delivery' ? filter : 'all'} onChange={e => setFilter(e.target.value as PackageFilter)}>
                                <option value="all">More statuses...</option>
                                <option value="ready">Ready for Collection</option>
                                <option value="delivery">Out for Delivery</option>
                            </select>
                            <select aria-label="Shipping method filter" className={selectStyle} value={method} onChange={e => setMethod(e.target.value)}>
                                <option value="all">All Methods</option>
                                <option>Air Freight</option>
                                <option>Sea Freight</option>
                            </select>
                        </div>
                    </div>

                    {/* Package list / states */}
                    {failed ? (
                        <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-[#E2E2E2] bg-white p-10 text-center shadow-sm">
                            <span className="flex size-14 items-center justify-center rounded-full bg-[#FEE2E2]"><CloudOff className="text-[#BA1A1A]" /></span>
                            <h3 className="font-semibold text-[#0A1F44]">We couldn't load your packages. Please try again.</h3>
                            <Button onClick={() => { setRetry(n => n + 1) }} className="bg-[#0A1F44] text-white">Retry</Button>
                        </div>
                    ) : loading ? (
                        <div role="status" aria-label="Loading packages" className="space-y-4">
                            {[1, 2, 3].map(n => <div key={n} className="h-44 animate-pulse rounded-xl border border-[#E2E2E2] bg-white" />)}
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center">
                            <span className="flex size-14 items-center justify-center rounded-full bg-[#F3F4F6]"><SearchX className="text-[#5D5F5F]" /></span>
                            <h3 className="font-semibold text-[#0A1F44]">No matching packages</h3>
                            <p className="text-[13px] text-[#5D5F5F]">Try adjusting your search or filter criteria.</p>
                            <Button variant="outline" onClick={() => { setFilter('all'); setSearch(''); setMethod('all') }}>Clear Filters</Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {rows.map(p => <PackageCard key={p.id} p={p} />)}
                        </div>
                    )}
                </section>
            </>}
        </main>
    );
}