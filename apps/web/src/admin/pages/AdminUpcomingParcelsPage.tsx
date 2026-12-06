"use client";

import { useEffect, useState, type ReactNode } from 'react';
import Link from "@/components/shared/AdminLink";
import { Package, CheckCircle2, Truck, Clock, Search, RotateCcw, Eye, Copy, ScanLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/portal-ui/card';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Badge } from '@/components/portal-ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/portal-ui/select';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/portal-ui/dialog';
import { Skeleton } from '@/components/portal-ui/skeleton';
import PreAlertDetailsDrawer from '@/admin/components/PreAlertDetailsDrawer';
import { listUpcomingParcels, arrivalStatus, acceptedDay, waitingDays, floridaDay } from '@/api/upcomingParcels.api';
import type { AdminPreAlert } from '@/types/adminPreAlert';
const orange = 'bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]';
const tabs = ['All Upcoming', 'Expected Today', 'Awaiting Arrival', 'Overdue'] as const;
type Filter = typeof tabs[number] | 'Accepted Today' | 'Over 7 Days';
const colors = { 'Awaiting Arrival': 'bg-[#DBEAFE] text-[#1E3A8A]', 'Expected Today': 'bg-[#FEF3C7] text-[#78350F]', 'Overdue': 'bg-[#FFDAD6] text-[#410002]' };
function formatDate(day?: string) { return day ? new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'; }

// ---------- Shared styles ----------
const panel = 'gap-0 rounded-xl border-[#E5E7EB] bg-white p-0 shadow-sm';
const control = 'h-10 rounded-lg border-[#E2E2E2] bg-white text-[13px] text-[#0A1F44] shadow-sm';

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={`${control} w-full data-[size=default]:h-10 sm:w-auto sm:min-w-36`}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}: All</SelectItem>
        {options.map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-white p-4">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]">{title}</h3>
      <dl className="space-y-2">{children}</dl>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[13px]">
      <dt className="shrink-0 text-[#6B7280]">{label}</dt>
      <dd className="min-w-0 break-all text-right font-medium text-[#0A1F44]">{children}</dd>
    </div>
  );
}

export default function AdminUpcomingParcelsPage() {
  const [rows, setRows] = useState<AdminPreAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [filter, setFilter] = useState<Filter>('All Upcoming');
  const [query, setQuery] = useState('');
  const [retailer, setRetailer] = useState('all');
  const [carrier, setCarrier] = useState('all');
  const [method, setMethod] = useState('all');
  const [account, setAccount] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dates, setDates] = useState(false);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminPreAlert | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => { let active = true; setLoading(true); setError(''); listUpcomingParcels().then(data => { if (active) setRows(data); }).catch(() => { if (active) setError('Unable to load upcoming parcels.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [reload]);
  useEffect(() => { const refresh = () => setReload(x => x + 1); window.addEventListener('focus', refresh); window.addEventListener('storage', refresh); return () => { window.removeEventListener('focus', refresh); window.removeEventListener('storage', refresh); }; }, []);
  useEffect(() => { setPage(1); }, [filter, query, retailer, carrier, method, account, from, to, size]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3000); return () => clearTimeout(timer); }, [notice]);
  const matches = (r: AdminPreAlert, f: Filter) => f === 'All Upcoming' || (f === 'Accepted Today' ? acceptedDay(r) === floridaDay() : f === 'Over 7 Days' ? (waitingDays(r) ?? 0) > 7 : arrivalStatus(r) === f);
  const count = (f: Filter) => rows.filter(r => matches(r, f)).length;
  const cards = [{ label: 'Total Expected Parcels', filter: 'All Upcoming', icon: Package, color: 'bg-[#EDF0FF] text-[#0A1F44]' }, { label: 'Accepted Today', filter: 'Accepted Today', icon: CheckCircle2, color: 'bg-[#DBEAFE] text-[#1E3A8A]' }, { label: 'Expected Today', filter: 'Expected Today', icon: Truck, color: 'bg-[#FEF3C7] text-[#78350F]' }, { label: 'Awaiting Arrival Over 7 Days', filter: 'Over 7 Days', icon: Clock, color: 'bg-[#FFDAD6] text-[#410002]' }] as const;
  const filtered = rows.filter(r => { const day = acceptedDay(r); return matches(r, filter) && [r.id, r.customer, r.mailbox, r.tracking, r.item].some(v => v.toLowerCase().includes(query.trim().toLowerCase())) && (retailer === 'all' || r.retailer === retailer) && (carrier === 'all' || r.carrier === carrier) && (method === 'all' || r.shippingMethod === method) && (account === 'all' || r.account === account) && (!from || !!day && day >= from) && (!to || !!day && day <= to); });
  const pages = Math.max(1, Math.ceil(filtered.length / size)); const current = Math.min(page, pages); const visible = filtered.slice((current - 1) * size, current * size);
  const reset = () => { setFilter('All Upcoming'); setQuery(''); setRetailer('all'); setCarrier('all'); setMethod('all'); setAccount('all'); setFrom(''); setTo(''); setPage(1); };
  const copy = async (value: string) => { try { await navigator.clipboard.writeText(value); setNotice('Copied tracking number.'); } catch { setNotice('Clipboard unavailable. Copy the tracking number manually.'); } };
  const receive = (r?: AdminPreAlert) => '/admin/warehouse/receive' + (r ? '?' + new URLSearchParams({ preAlertId: r.id, tracking: r.tracking }) : '');
  const options = (key: 'retailer' | 'carrier') => Array.from(new Set(rows.map(r => r[key]).filter((v): v is string => !!v))).sort();
  return (
    <div className="min-w-0 space-y-6 text-[#1A1C1C]">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A1F44]">Upcoming Parcels</h1>
          <p className="mt-1 text-sm text-[#6B7280]">Track accepted pre-alerts awaiting physical arrival at the Florida warehouse.</p>
        </div>
        <Button asChild className={`${orange} h-11 rounded-lg px-5 font-semibold shadow-sm`}>
          <Link href={receive()}><ScanLine size={18} />Scan &amp; Receive</Link>
        </Button>
      </header>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
        {cards.map(c => (
          <Card key={c.label} className={`${panel} transition hover:-translate-y-0.5 hover:shadow-md ${filter === c.filter ? 'border-[#0A1F44] ring-1 ring-[#0A1F44]' : ''}`}>
            <button type="button" aria-pressed={filter === c.filter} onClick={() => setFilter(c.filter)} className="flex h-full w-full items-center justify-between gap-3 rounded-xl p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]">
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-[#6B7280]">{c.label}</span>
                <span className="mt-2 block text-3xl font-bold leading-none tabular-nums text-[#0A1F44]">{loading || error ? '—' : count(c.filter)}</span>
              </span>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${c.color}`}><c.icon size={20} /></span>
            </button>
          </Card>
        ))}
      </section>

      {/* Tabs and filters */}
      <Card className={`${panel} min-w-0 overflow-hidden`}>
        <div className="flex gap-1 overflow-x-auto border-b border-[#EEF0F3] px-3 pt-2" aria-label="Arrival filters">
          {tabs.map(t => (
            <button key={t} aria-pressed={filter === t} onClick={() => setFilter(t)} className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[13px] font-semibold transition-colors ${filter === t ? 'border-[#FF6A00] text-[#0A1F44]' : 'border-transparent text-[#6B7280] hover:text-[#0A1F44]'}`}>
              {t}
              {t !== 'Awaiting Arrival' && <Badge className={`rounded-full border-0 ${t === 'All Upcoming' ? 'bg-[#EDF0FF] text-[#0A1F44]' : colors[t]}`}>{count(t)}</Badge>}
            </button>
          ))}
        </div>
        <div className="space-y-3 bg-[#F9FAFB] p-4">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <Input aria-label="Search upcoming parcels" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search customer, Mailbox ID, tracking #..." className={`${control} pl-9`} />
          </div>
          <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center">
            <Button variant="outline" className={control} onClick={() => setDates(true)}>{from || to ? `${formatDate(from)} – ${formatDate(to)}` : 'Acceptance date'}</Button>
            <FilterSelect label="Retailer" value={retailer} options={options('retailer')} onChange={setRetailer} />
            <FilterSelect label="Carrier" value={carrier} options={options('carrier')} onChange={setCarrier} />
            <FilterSelect label="Method" value={method} options={['Air', 'Sea']} onChange={setMethod} />
            <FilterSelect label="Account" value={account} options={['Personal', 'Business']} onChange={setAccount} />
            <Button variant="ghost" className="h-10 rounded-lg text-[13px] text-[#6B7280] hover:text-[#0A1F44] sm:ml-auto" onClick={reset}><RotateCcw size={15} />Reset filters</Button>
          </div>
        </div>
        {(filter === 'Accepted Today' || filter === 'Over 7 Days') && <div className="border-t border-[#EEF0F3] px-4 py-2 text-xs font-medium text-[#0A1F44]">Showing: {filter}</div>}
      </Card>

      {/* Parcel list */}
      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-48 w-full rounded-xl bg-gray-200" />)}</div>
      ) : error ? (
        <Card className={`${panel} items-center p-10 text-center`}>
          <p className="font-semibold text-[#0A1F44]">{error}</p>
          <Button variant="outline" className="mt-3" onClick={() => setReload(x => x + 1)}>Retry</Button>
        </Card>
      ) : !visible.length ? (
        <Card className={`${panel} items-center gap-3 p-12 text-center`}>
          <span className="grid size-14 place-items-center rounded-full bg-[#EEF1F7] text-[#0A1F44]"><Package /></span>
          <h2 className="font-semibold text-[#0A1F44]">{rows.length ? 'No matching parcels' : 'No upcoming parcels'}</h2>
          <p className="text-sm text-[#6B7280]">{rows.length ? 'Try changing your filters.' : 'Accepted pre-alerts will appear here.'}</p>
          <Button variant="outline" asChild={!rows.length} onClick={rows.length ? reset : undefined}>{rows.length ? 'Reset filters' : <Link href="/admin/warehouse/pre-alerts">View Incoming Pre-alerts</Link>}</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map(r => {
            const status = arrivalStatus(r);
            const waiting = waitingDays(r);
            return (
              <Card key={r.id} className={`${panel} min-w-0 overflow-hidden transition-shadow hover:shadow-md`}>
                {/* Item and status */}
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#0A1F44] text-white"><Package size={20} /></span>
                    <div className="min-w-0">
                      <h2 className="break-words text-base font-bold text-[#0A1F44]">{r.item}</h2>
                      <p className="break-all font-mono text-[11px] text-[#6B7280]">{r.id}</p>
                    </div>
                  </div>
                  <Badge className={`w-fit shrink-0 rounded-full border-0 px-3 py-1 ${colors[status]}`}>{status}</Badge>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 gap-px border-y border-[#EEF0F3] bg-[#EEF0F3] lg:grid-cols-3">
                  <Section title="Customer">
                    <Field label="Name"><Link href={receive(r)} className="font-semibold hover:underline">{r.customer}</Link></Field>
                    <Field label="Mailbox ID"><span className="font-mono text-xs">{r.mailbox}</span></Field>
                  </Section>
                  <Section title="Shipment">
                    <Field label="Tracking"><span className="font-mono text-xs">{r.tracking}</span></Field>
                    <Field label="Retailer">{r.retailer}</Field>
                    <Field label="Carrier">{r.carrier ?? '—'}</Field>
                    <Field label="Shipping">{r.shippingMethod ?? '—'}</Field>
                  </Section>
                  <Section title="Timeline">
                    <Field label="Accepted">{formatDate(acceptedDay(r))}</Field>
                    <Field label="Expected Arrival">{formatDate(r.expectedArrival)}</Field>
                    <Field label="Waiting">{waiting === undefined ? '—' : `${waiting} days`}</Field>
                  </Section>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 px-4 py-3">
                  <Button variant="outline" size="sm" className="h-9 rounded-lg" title="View Pre-alert Details" aria-label={`View ${r.id}`} onClick={() => setSelected(r)}><Eye size={16} />View Details</Button>
                  <Button variant="outline" size="sm" className="h-9 rounded-lg" title="Copy Tracking Number" aria-label={`Copy ${r.tracking}`} onClick={() => void copy(r.tracking)}><Copy size={16} />Copy Tracking</Button>
                  <Button asChild size="sm" className={`${orange} h-9 rounded-lg font-semibold`}><Link href={receive(r)}><ScanLine size={16} />Scan &amp; Receive</Link></Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <footer className="flex flex-col items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 text-[13px] text-[#6B7280] shadow-sm md:flex-row md:justify-between">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>Showing {filtered.length ? (current - 1) * size + 1 : 0}–{Math.min(current * size, filtered.length)} of {filtered.length} parcels</span>
          <FilterSelect label="Rows per page" value={String(size)} options={['10', '25', '50']} onChange={v => setSize(v === 'all' ? 10 : Number(v))} />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 rounded-lg" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={15} />Previous</Button>
          <span className="rounded-lg bg-[#0A1F44] px-3 py-2 text-xs font-semibold text-white">{current} / {pages}</span>
          <Button variant="outline" size="sm" className="h-9 rounded-lg" disabled={current === pages} onClick={() => setPage(current + 1)}>Next<ChevronRight size={15} /></Button>
        </div>
      </footer>

      <Dialog open={dates} onOpenChange={setDates}><DialogContent><DialogTitle>Acceptance date range</DialogTitle><DialogDescription>Filter by the Florida warehouse acceptance date.</DialogDescription><label className="text-sm">From<Input type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></label><label className="text-sm">To<Input type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></label><Button onClick={() => setDates(false)} className={orange}>Done</Button></DialogContent></Dialog>
      {selected && <PreAlertDetailsDrawer key={selected.id} row={selected} onClose={() => setSelected(null)} onUpdated={() => { setSelected(null); setReload(x => x + 1); }} />}
      {notice && <div role="status" className="fixed bottom-4 right-4 z-50 rounded-lg bg-[#0A1F44] px-4 py-3 text-sm text-white shadow-lg">{notice}</div>}
    </div>
  );
}