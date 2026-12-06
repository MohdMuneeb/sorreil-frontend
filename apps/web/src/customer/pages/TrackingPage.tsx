"use client";

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, Check, FilterX, MapPin, Package, Plane, PlaneTakeoff, Search, SearchX, Ship, Warehouse } from 'lucide-react';
import Link from "next/link";
import { usePortalSearchParams } from "@/hooks/usePortalSearchParams";
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { getMailboxId, trackShipments, trackingStatuses } from '@/api/tracking.api';
import type { TrackedParcel, TrackingStatus } from '@/api/tracking.api';

const panel = 'rounded-xl border border-[#E2E2E2] bg-white shadow-sm';
const navy = 'bg-[#0A1F44] text-white hover:bg-[#1D2F55]';
const muted = 'text-[#5D5F5F]';
const mono = 'font-["Red_Hat_Mono",monospace]';
const filters = ['All Parcels', ...trackingStatuses] as const;
type Filter = 'All Parcels' | TrackingStatus;
const stages = ['USA', 'Transit', 'Jamaica', 'Delivered'];
const badges = ['bg-[#EDF0FF] text-[#041A3F]', 'bg-[#DBEAFE] text-[#1E3A8A]', 'bg-[#FFEDE6] text-[#A14000]'];
const PAGE_SIZE = 10;

function Progress({ stage }: { stage: number }) {
  return (
    <div className="grid grid-cols-4" aria-label={`Shipment progress: stage ${stage + 1} of 4`}>
      {stages.map((label, i) => (
        <div key={label} className="relative flex min-w-0 flex-col items-center gap-1">
          {i > 0 && <span className={`absolute right-1/2 top-2.5 h-0.5 w-full -translate-y-1/2 ${i <= stage ? 'bg-[#15803D]' : 'bg-[#E2E2E2]'}`} />}
          <span title={label} className={`relative flex size-5 items-center justify-center rounded-full ${i < stage ? 'bg-[#15803D] text-white' : i === stage ? 'bg-[#FF6A00] ring-4 ring-[#FFEDE6]' : 'border-2 border-[#E2E2E2] bg-white'}`}>
            {i < stage ? <Check size={12} /> : i === stage ? <span className="size-2 rounded-full bg-white" /> : null}
          </span>
          <span className={`text-[11px] ${i === stage ? 'font-semibold text-[#0A1F44]' : muted}`}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function ParcelCard({ parcel: p }: { parcel: TrackedParcel }) {
  const Method = p.method === 'Sea Freight' ? Ship : Plane;
  const badge = badges[p.progress] ?? 'bg-[#DCFCE7] text-[#14532D]';

  return (
    <article className={`${panel} p-3.5 transition hover:border-[#0A1F44]/30 hover:shadow-md`}>
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-2 xl:grid-cols-12">
        <div className="flex min-w-0 items-start gap-3 xl:col-span-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF0FF] text-[#0A1F44]">
            <Method size={17} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="break-words text-sm font-semibold text-[#0A1F44]">{p.product}</h3>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge}`}>{p.trackingStatus}</span>
            </div>
            <p className={`mt-0.5 break-all text-xs text-[#1A1C1C] ${mono}`}>{p.trackingNumber}</p>
            <p className={`truncate text-[11px] ${mono} ${muted}`} title={p.id}>{p.id}</p>
          </div>
        </div>

        <div className="space-y-1 text-xs xl:col-span-2">
          <p className="font-semibold text-[#0A1F44]">{p.method}</p>
          <p className={`flex items-start gap-1 ${muted}`}><MapPin size={14} className="shrink-0" />{p.location}</p>
        </div>

        <div className="min-w-0 xl:col-span-4">
          <Progress stage={p.progress} />
        </div>

        <div className="flex xl:col-span-2 xl:justify-end">
          <Link href={`/customer/tracking/${encodeURIComponent(p.trackingNumber)}`} className={`inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold xl:w-auto ${navy}`}>
            View Tracking <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text: ReactNode; children?: ReactNode }) {
  return (
    <section className={`${panel} flex flex-col items-center gap-2 px-4 py-8 text-center`}>
      <span className="rounded-full bg-[#FFF0E5] p-3 text-[#C2510A]">{icon}</span>
      <h2 className="text-sm font-semibold text-[#0A1F44]">{title}</h2>
      <p className={`max-w-md text-xs leading-5 ${muted}`}>{text}</p>
      {children}
    </section>
  );
}

export default function TrackingPage() {
  const [params, setParams] = usePortalSearchParams();
  const mailboxId = getMailboxId();
  const query = params.get('id') || mailboxId;
  const [input, setInput] = useState(query);
  const [filter, setFilter] = useState<Filter>('All Parcels');
  const [data, setData] = useState<TrackedParcel[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setInput(query);
    setFilter('All Parcels');
    setPage(1);
    let live = true;
    setLoading(true);
    setError(false);
    setData(null);
    trackShipments(query)
      .then(result => { if (live) setData(result); })
      .catch(() => { if (live) setError(true); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [query, retry]);

  function search(value: string) {
    setInput(value);
    setFilter('All Parcels');
    setPage(1);
    setParams(value.trim() ? { id: value.trim() } : {});
  }

  const rows = data || [];
  const filtered = rows.filter(p => filter === 'All Parcels' || p.trackingStatus === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const metrics = [
    { label: 'Total Parcels', value: rows.length, Icon: Package, color: 'bg-[#EDF0FF] text-[#041A3F]' },
    { label: 'In Transit', value: rows.filter(p => p.trackingStatus === 'In Transit').length, Icon: PlaneTakeoff, color: 'bg-[#DBEAFE] text-[#1E3A8A]' },
    { label: 'Arrived in Jamaica', value: rows.filter(p => p.trackingStatus === 'Arrived in Jamaica').length, Icon: Warehouse, color: 'bg-[#FFEDE6] text-[#A14000]' },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 pb-24 text-[#1A1C1C] sm:p-5 lg:pb-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">Track Shipment</h1>
          <p className={`mt-0.5 text-[13px] ${muted}`}>Track all your parcels in one place.</p>
        </div>
      </header>

      {/* Search */}
      <section className={`${panel} p-4`}>
        <form onSubmit={e => { e.preventDefault(); search(input); }}>
          <label htmlFor="tracking-query" className="mb-1.5 block text-[13px] font-semibold text-[#0A1F44]">Surreil Mailbox ID or Tracking Number</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search size={16} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
              <Input id="tracking-query" value={input} onChange={e => setInput(e.target.value)} placeholder="Enter Mailbox ID or Tracking Number" className={`h-10 w-full rounded-lg border-[#E2E2E2] bg-white pl-9 text-[13px] ${mono}`} />
            </div>
            <Button type="submit" className="h-10 rounded-lg bg-[#FF6A00] px-5 text-[13px] font-semibold text-[#0A1F44] hover:bg-[#E05E00]">Track Shipments</Button>
          </div>
          <p className={`mt-2 text-xs leading-5 ${muted}`}>
            Your assigned Smart Mailbox ID: <strong className={`${mono} break-all text-[#0A1F44]`}>{mailboxId}</strong>. Showing parcels authorized for your account.
          </p>
        </form>
      </section>

      {loading ? (
        <section className={`${panel} space-y-3 p-4`} aria-busy="true">
          <p className={`text-xs font-semibold ${muted}`}>Loading shipment information...</p>
          {[1, 2, 3].map(i => <div key={i} className="h-16 animate-pulse rounded-lg bg-[#F2F2F2]" />)}
        </section>
      ) : error ? (
        <section className={`${panel} space-y-3 p-6 text-center text-sm`} role="alert">
          <p>Unable to load shipments.</p>
          <Button className={navy} onClick={() => setRetry(n => n + 1)}>Retry</Button>
        </section>
      ) : data === null ? (
        <EmptyState
          icon={<SearchX size={22} />}
          title="Tracking information unavailable"
          text={<>No authorized shipment was found for that tracking number or Mailbox ID. Check your entry or view all parcels for your Mailbox <strong>{mailboxId}</strong>.</>}
        >
          <Button className={`mt-1 h-auto min-h-9 whitespace-normal rounded-lg text-xs ${navy}`} onClick={() => search(mailboxId)}>Show My Parcels ({mailboxId})</Button>
        </EmptyState>
      ) : (
        <>
          {/* Summary */}
          <section className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Shipment Summary">
            {metrics.map(({ label, value, Icon, color }) => (
              <div key={label} className={`${panel} flex min-w-0 flex-col items-center gap-2 p-3 text-center sm:flex-row sm:text-left`}>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${color}`}><Icon size={17} /></span>
                <div className="min-w-0">
                  <p className="text-xl font-bold leading-6 tabular-nums text-[#0A1F44]">{value}</p>
                  <p className={`text-[11px] sm:text-xs ${muted}`}>{label}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Shipments */}
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-[15px] font-semibold text-[#0A1F44]">Your Shipments</h2>
              <span className={`text-xs ${muted}`}>{filtered.length} {filtered.length === 1 ? 'parcel' : 'parcels'} found</span>
            </div>

            <div className="flex flex-wrap gap-1.5" aria-label="Filter parcels by status">
              {filters.map(f => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setPage(1); }} className={`min-h-8 rounded-full border px-3 text-xs font-semibold transition ${filter === f ? 'border-[#0A1F44] bg-[#0A1F44] text-white' : 'border-[#E2E2E2] bg-white text-[#5D5F5F] hover:border-[#0A1F44] hover:text-[#0A1F44]'}`}>
                  {f}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              {visible.map(p => <ParcelCard key={p.id} parcel={p} />)}
              {!visible.length && (
                <EmptyState
                  icon={<FilterX size={20} />}
                  title={rows.length ? 'No parcels with this status' : 'No parcels yet'}
                  text={rows.length ? 'Select All Parcels to view all shipments.' : 'Received packages will appear here.'}
                />
              )}
            </div>

            <footer className={`flex flex-wrap items-center justify-between gap-2 text-xs ${muted}`}>
              <span>{filtered.length ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)} of ${filtered.length} parcels` : 'Showing 0 parcels'}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <span className="flex min-w-8 items-center justify-center rounded-md bg-[#0A1F44] px-2 text-white">{page}</span>
                <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            </footer>
          </section>
        </>
      )}
    </main>
  );
}