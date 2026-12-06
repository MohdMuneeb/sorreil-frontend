"use client";

import { useEffect, useState } from 'react';
import Link from "next/link";
import { ClipboardList, CloudOff, Info, Plus, Search } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { listPreAlerts } from '@/api/preAlerts.api';
import { PRE_ALERT_STATUSES, type PreAlert, type PreAlertStatus } from '@/types/preAlert';

const panel = 'rounded-[10px] border border-[#E2E2E2] bg-white';
const orange = 'min-h-11 rounded-lg bg-[#FF6A00] px-4 text-[13px] font-medium text-[#0A1F44] hover:bg-[#E05E00] inline-flex items-center justify-center gap-1';
const statusColors: Record<PreAlertStatus, string> = {
  'Pending Review': 'bg-[#F8F8F8] border border-[#E2E2E2] text-[#5D5F5F]',
  'Awaiting Arrival': 'bg-[#DBEAFE] text-[#1E3A8A]',
  'Correction Required': 'bg-[#FEF3C7] text-[#78350F]',
  Received: 'bg-[#DCFCE7] text-[#14532D]',
};
function StatusBadge({ status }: { status: PreAlertStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[status]}`}>{status}</span>;
}
function dateLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function AlertAction({ item, mobile = false }: { item: PreAlert; mobile?: boolean }) {
  const correction = item.status === 'Correction Required';
  const received = item.status === 'Received' && item.packageId;
  const id = encodeURIComponent(item.id);
  const to = received ? `/customer/packages/${item.packageId}` : `/customer/pre-alerts/${id}${correction ? '/edit' : ''}`;
  const label = correction ? 'Update Pre-alert' : received ? 'View Package' : 'View Details';
  return <Link href={to} className={mobile ? `mt-1 flex min-h-11 items-center justify-center rounded-md text-xs font-semibold ${correction ? 'bg-[#FF6A00] text-[#0A1F44]' : 'border border-[#E2E2E2] bg-white text-[#0A1F44]'}` : `whitespace-nowrap text-xs font-semibold hover:underline ${correction ? 'text-[#A14000]' : 'text-[#0A1F44]'}`}>{label}</Link>;
}
export default function PreAlertsPage() {
  const [items, setItems] = useState<PreAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  useEffect(() => {
    let active = true;
    setLoading(true); setError(false);
    listPreAlerts().then(data => { if (active) setItems(data); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  const filtered = items.filter(item => (status === 'all' || item.status === status) && [item.id, item.product, item.retailer, item.trackingNumber].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const failed = error;
  const empty = items.length === 0;
  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-5 p-4 pb-24 sm:p-6 lg:pb-6 text-[#1A1C1C] text-[13px] leading-[18px]">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1"><h1 className="text-2xl leading-8 font-bold tracking-[-0.4px] text-[#0A1F44]">My Pre-alerts</h1><p className="text-sm leading-5 text-[#5D5F5F]">Manage your incoming packages and track their pre-alert status.</p></div>
        <Link href="/customer/pre-alerts/create" className={`${orange} self-start whitespace-nowrap sm:self-auto`}><Plus size={18} />Create Pre-alert</Link>
      </section>
     
      {!dismissed && <section className={`${panel} flex items-start justify-between gap-3 p-3`}><div className="flex items-start gap-2"><Info size={20} className="mt-0.5 shrink-0 text-[#0A1F44]" /><div><strong className="text-sm font-semibold text-[#0A1F44]">What is a pre-alert?</strong><p className="mt-0.5 text-[#5D5F5F]">Already placed an online order? Submit your tracking number and purchase details so we know your package is coming.</p></div></div><button type="button" onClick={() => setDismissed(true)} className="shrink-0 text-xs font-semibold text-[#5D5F5F] hover:text-[#0A1F44]">Dismiss</button></section>}
      {failed || loading ? <section className="flex flex-col gap-3" aria-live="polite">{failed && <div className="flex flex-col justify-between gap-2 rounded-[10px] border border-[#BA1A1A] bg-[#FFDAD6] p-3 text-[#410002] sm:flex-row sm:items-center"><span className="flex items-center gap-2"><CloudOff size={20} className="shrink-0" />We couldn't load your pre-alerts. Please try again.</span><Button variant="outline" onClick={() => { setRetry(n => n + 1); }}>Retry</Button></div>}<div className={`${panel} flex flex-col gap-2 p-4`} aria-label="Loading pre-alerts">{[0, 1, 2].map(n => <div key={n} className="h-10 animate-pulse rounded bg-[#F2F2F2]" />)}</div></section> : empty ? <section className={`${panel} flex flex-col items-center gap-3 p-6 text-center`}><span className="flex size-11 items-center justify-center rounded-full border border-[#E2E2E2] bg-[#F8F8F8] text-[#5D5F5F]"><ClipboardList size={22} /></span><h2 className="text-lg font-semibold text-[#0A1F44]">No pre-alerts yet</h2><p className="max-w-md text-[#5D5F5F]">Once you've placed an online order, submit your tracking number and purchase details to let us know your package is coming.</p><div className="flex flex-wrap items-center justify-center gap-3"><Link className={orange} href="/customer/pre-alerts/create">Create Your First Pre-alert</Link><Link className="text-xs font-semibold text-[#0A1F44] hover:underline" href="/customer/mailbox">View My USA Address</Link></div></section> : <section className={`${panel} flex min-w-0 flex-col gap-3 p-4`}>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div className="relative w-full max-w-md"><Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5D5F5F]" /><Input type="search" aria-label="Search pre-alerts" placeholder="Search pre-alerts..." value={search} onChange={e => setSearch(e.target.value)} className="h-11 rounded-lg border-[#E2E2E2] bg-[#F8F8F8] pl-9 text-[13px] focus:bg-white" /></div><select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)} className="min-h-11 rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] px-3 text-[13px]"><option value="all">All statuses</option>{PRE_ALERT_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
        {!filtered.length ? <div className="flex flex-col items-center gap-2 rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-5 text-center"><p className="text-sm font-semibold text-[#0A1F44]">No matching pre-alerts</p><Button variant="outline" onClick={() => { setSearch(''); setStatus('all'); }}>Clear Filters</Button></div> : <>
          <div className="hidden overflow-x-auto rounded-lg border border-[#E2E2E2] md:block"><table className="w-full border-collapse text-left"><thead className="border-b border-[#E2E2E2] bg-[#F8F8F8] text-xs font-semibold text-[#5D5F5F]"><tr>{['Pre-alert ID', 'Product / Retailer', 'Tracking Number', 'Submitted Date', 'Status', 'Action'].map((h, i) => <th key={h} scope="col" className={`px-3 py-2 ${i === 5 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead><tbody className="divide-y divide-[#E2E2E2]">{filtered.map(item => <tr key={item.id} className="hover:bg-[#F8F8F8]"><td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-[#0A1F44]">{item.id}</td><td className="px-3 py-3"><strong className="text-[#0A1F44]">{item.product}</strong><p className="text-[#5D5F5F]">{item.retailer}</p>{item.correctionNote && <p className="mt-0.5 text-xs font-semibold text-[#B45309]">{item.correctionNote}</p>}</td><td className="whitespace-nowrap px-3 py-3 font-mono text-xs">{item.trackingNumber}</td><td className="whitespace-nowrap px-3 py-3 tabular-nums text-[#5D5F5F]">{dateLabel(item.submittedDate)}</td><td className="px-3 py-3"><StatusBadge status={item.status} /></td><td className="px-3 py-3 text-right"><AlertAction item={item} /></td></tr>)}</tbody></table></div>
          <div className="flex flex-col gap-2 md:hidden">{filtered.map(item => <article key={item.id} className="flex flex-col gap-1 rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-3"><div className="flex flex-wrap justify-between gap-1"><strong className="text-[#0A1F44]">{item.product}</strong><span className="font-mono text-xs">{item.id}</span></div><div className="flex flex-wrap justify-between gap-1 text-[#5D5F5F]"><span className="break-all">{item.retailer} · {item.trackingNumber}</span><span>{dateLabel(item.submittedDate)}</span></div>{item.correctionNote && <p className="text-xs font-semibold text-[#B45309]">{item.correctionNote}</p>}<div className="pt-1"><StatusBadge status={item.status} /></div><AlertAction item={item} mobile /></article>)}</div></>}
      </section>}
    </main>
  );
}
