"use client";
import PackageOperations from "@/admin/components/PackageOperations";

import { useEffect, useState } from 'react';
import Link from "@/components/shared/AdminLink";
import { Package, Inbox, Clock, Box, Plane, CheckCircle, Download, ScanBarcode, Plus, Search, SlidersHorizontal, Columns3, RotateCcw, AlertTriangle, Eye, Ship } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Badge } from '@/components/portal-ui/badge';
import { Skeleton } from '@/components/portal-ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/portal-ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/portal-ui/dialog';
import {
  listAdminPackages, setPackageStatus, type AdminPackageStatusUpdate,
  markReadyToDispatch,
} from '@/api/adminPackages.api';
import { packageStatuses, type AdminPackage } from '@/types/adminPackage';
import PackagePaymentInfo from '@/components/shared/payments/PackagePaymentInfo';


const navy = 'bg-[#0A1F44] text-white hover:bg-[#1D2F55]';
const orange = 'bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]';
const day = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const receivedDay = (p: AdminPackage) => p.receivedAt.length === 10 ? p.receivedAt : day(new Date(p.receivedAt));
const eligible = (p: AdminPackage) => p.status === 'Ready to Dispatch';
const badgeColors: Record<string, string> = { Received: 'bg-blue-100 text-blue-900', Processing: 'bg-amber-100 text-amber-900', 'Ready to Dispatch': 'bg-green-100 text-green-900', 'Manifest Assigned': 'bg-indigo-100 text-indigo-900', 'In Transit': 'bg-blue-100 text-blue-900', 'Arrived in Jamaica': 'bg-green-100 text-green-900', 'Ready for Pickup': 'bg-green-100 text-green-900', 'Out for Delivery': 'bg-blue-100 text-blue-900', Completed: 'bg-gray-100 text-gray-800' };
function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return <select aria-label={label} className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]/40" value={value} onChange={e => onChange(e.target.value)}><option value="all">{label}: All</option>{options.map(v => <option key={v}>{v}</option>)}</select>;
}
export default function AdminAllPackagesPage() {
  const [rows, setRows] = useState<AdminPackage[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [reload, setReload] = useState(0);
  const [status, setStatus] = useState('all'); const [query, setQuery] = useState(''); const [date, setDate] = useState('all');
  const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [method, setMethod] = useState('all');
  const [invoice, setInvoice] = useState('all'); const [payment, setPayment] = useState('all'); const [location, setLocation] = useState('all');
  const [more, setMore] = useState(false); const [columns, setColumns] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]); const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1); const [size, setSize] = useState(10);
  const [detail, setDetail] = useState<AdminPackage | null>(null);
  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");

  const updatePackage = async (packageId: string, status: AdminPackageStatusUpdate) => {
    if (updating) return;

    setStatusError("");
    setUpdating(true);

    try {
      const updated = await (status === "Ready to Dispatch" ? markReadyToDispatch(packageId) : setPackageStatus(packageId, status));

      setRows(old =>
        old.map(p =>
          p.id === packageId ? updated : p
        )
      );

      setDetail(old =>
        old?.id === packageId ? updated : old
      );

    } catch (error) {
      setStatusError(error instanceof Error ? error.message : "Unable to update package.");
    } finally {
      setUpdating(false);
    }
  };
  useEffect(() => { let active = true; setLoading(true); setError(''); listAdminPackages().then(r => { if (active) setRows(r) }).catch(() => { if (active) setError('Unable to load packages.') }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [reload]);
  useEffect(() => { setPage(1); setSelected([]) }, [status, query, date, from, to, method, invoice, payment, location, size]);
  const today = day(new Date());
  const matchesDate = (p: AdminPackage) => { const d = receivedDay(p); if (date === 'all') return true; if (date === 'custom') return (!from || d >= from) && (!to || d <= to); const n = date === 'Today' ? 0 : date === 'Yesterday' ? 1 : date === 'Last 5 Days' ? 4 : date === 'Last 7 Days' ? 6 : 29; const start = new Date(); start.setDate(start.getDate() - n); return date === 'Yesterday' ? d === day(start) : d >= day(start) && d <= today };
  const filtered = rows.filter(p => (status === 'all' || p.status === status) && (method === 'all' || p.method === method) && (invoice === 'all' || p.invoice === invoice) && (payment === 'all' || p.payment === payment) && (location === 'all' || p.location === location) && matchesDate(p) && [p.id, p.customer, p.mailbox, p.tracking, p.trackingId, p.item].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / size)); const current = Math.min(page, pages); const visible = filtered.slice((current - 1) * size, current * size);
  const chosen = filtered.filter(p => selected.includes(p.id) && eligible(p)); const air = chosen.filter(p => p.method === 'Air'); const sea = chosen.filter(p => p.method === 'Sea'); const mixed = air.length > 0 && sea.length > 0;
  const toggle = (id: string) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const reset = () => { setStatus('all'); setQuery(''); setDate('all'); setFrom(''); setTo(''); setMethod('all'); setInvoice('all'); setPayment('all'); setLocation('all'); setSelected([]); setPage(1) };
  const manifestUrl = '/admin/manifests/create?' + new URLSearchParams({ packageIds: chosen.map(p => p.id).join(','), method: chosen[0]?.method ?? '' });
  const exportCsv = () => { const escape = (v: unknown) => '"' + String(v).replace(/^[=+@\-]/, "'$&").replace(/"/g, '""') + '"'; const csv = [['Package ID', 'Customer', 'Mailbox', 'Retailer Tracking', 'Sorreil Tracking', 'Item', 'Weight lb', 'Dimensions', 'Method', 'Received', 'Status', 'Invoice', 'Payment'], ...filtered.map(p => [p.id, p.customer, p.mailbox, p.tracking, p.trackingId, p.item, p.weight, p.dimensions, p.method, p.receivedAt, p.status, p.invoice, p.payment])].map(r => r.map(escape).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'sorreil-packages.csv'; a.click(); URL.revokeObjectURL(url) };
  const cards = [{ label: 'Total Packages', value: rows.length, icon: Package, status: 'all', color: 'bg-[#EDF0FF]' }, { label: 'Received Today', value: rows.filter(p => receivedDay(p) === today).length, icon: Inbox, status: 'all', color: 'bg-blue-100' }, { label: 'Processing', value: rows.filter(p => p.status === 'Processing').length, icon: Clock, status: 'Processing', color: 'bg-amber-100' }, { label: 'Ready to Dispatch', value: rows.filter(eligible).length, icon: Box, status: 'Ready to Dispatch', color: 'bg-green-100' }, { label: 'In Transit', value: rows.filter(p => p.status === 'In Transit').length, icon: Plane, status: 'In Transit', color: 'bg-blue-100' }, { label: 'Arrived in Jamaica', value: rows.filter(p => p.status === 'Arrived in Jamaica').length, icon: CheckCircle, status: 'Arrived in Jamaica', color: 'bg-green-100' }];
  const selectable = visible.filter(eligible); const allChecked = selectable.length > 0 && selectable.every(p => selected.includes(p.id));
  const th = 'h-10 whitespace-nowrap px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500';
  const td = 'px-3 py-2 align-middle';
  const sub = 'mt-0.5 text-[11px] text-slate-500';
  const tool = 'h-9 rounded-lg border-slate-200 text-xs';

  return (
    <main className="min-w-0 space-y-4 text-slate-900">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0A1F44]">All Packages</h1>
          <p className="text-xs text-slate-500">Manage received packages, monitor shipment status, and prepare packages for dispatch.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className={tool} onClick={exportCsv} disabled={loading || !!error}><Download size={15} />Export CSV</Button>
          <Button asChild className={`h-9 text-xs ${navy}`}><Link href="/admin/warehouse/receive"><ScanBarcode size={15} />Scan &amp; Receive</Link></Button>
          <Button asChild className={`h-9 text-xs ${orange}`}><Link href="/admin/manifests/create"><Plus size={15} />Create Manifest</Link></Button>
        </div>
      </header>

      {/* Summary cards */}
      <section className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(c => (
          <button key={c.label} onClick={() => { reset(); setStatus(c.status); if (c.label === 'Received Today') setDate('Today') }} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left shadow-sm transition hover:border-[#FF6A00]">
            <span className={`shrink-0 rounded-lg p-2 text-[#0A1F44] ${c.color}`}><c.icon size={16} /></span>
            <span className="min-w-0">
              <strong className="block text-lg leading-tight tabular-nums text-[#0A1F44]">{loading ? '—' : c.value}</strong>
              <span className="block truncate text-[11px] font-medium text-slate-500" title={c.label}>{c.label}</span>
            </span>
          </button>
        ))}
      </section>

      <section className="min-w-0 overflow-clip rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Status tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 p-2">
          {['all', ...packageStatuses].map(s => (
            <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${status === s ? 'bg-[#0A1F44] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {s === 'all' ? 'All Packages' : s}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <div className="relative w-full sm:min-w-56 sm:flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Package ID, customer, Mailbox ID, tracking #..." aria-label="Search packages" className="h-9 rounded-lg border-slate-200 bg-slate-50 pl-9 text-xs" />
          </div>
          <Filter label="Date" value={date} options={['Today', 'Yesterday', 'Last 5 Days', 'Last 7 Days', 'Last 30 Days', 'custom']} onChange={setDate} />
          <Filter label="Shipping" value={method} options={['Air', 'Sea']} onChange={setMethod} />
          <Button variant="outline" className={`${tool} ${more ? 'bg-slate-100' : ''}`} onClick={() => setMore(!more)}><SlidersHorizontal size={15} />More Filters</Button>
          <Button variant="outline" className={`${tool} ${columns ? 'bg-slate-100' : ''}`} onClick={() => setColumns(!columns)}><Columns3 size={15} />Columns</Button>
          <Button variant="ghost" className="h-9 text-xs text-slate-600" onClick={reset}><RotateCcw size={15} />Reset filters</Button>
          {date === 'custom' && (
            <div className="flex w-full flex-wrap gap-2">
              <Input aria-label="From date" type="date" value={from} onChange={e => setFrom(e.target.value)} className="h-9 w-auto text-xs" />
              <Input aria-label="To date" type="date" value={to} onChange={e => setTo(e.target.value)} className="h-9 w-auto text-xs" />
            </div>
          )}
          {more && (
            <div className="flex w-full flex-wrap gap-2 rounded-lg bg-slate-50 p-2">
              <Filter label="Invoice" value={invoice} options={['Not Issued', 'Draft', 'Issued']} onChange={setInvoice} />
              <Filter label="Payment" value={payment} options={['Not Applicable', 'Unpaid', 'Paid', 'COD Pending']} onChange={setPayment} />
              <Filter label="Warehouse" value={location} options={['Florida', 'Jamaica', 'Transit']} onChange={setLocation} />
            </div>
          )}
          {columns && (
            <div className="flex w-full flex-wrap gap-4 rounded-lg bg-slate-50 p-3">
              {['Dimensions', 'Invoice', 'Payment'].map(c => (
                <label key={c} className="flex items-center gap-2 text-xs">
                  <input type="checkbox" className="accent-[#0A1F44]" checked={!hidden.includes(c)} onChange={() => setHidden(h => h.includes(c) ? h.filter(x => x !== c) : [...h, c])} />{c}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Selection bar */}
        {!!chosen.length && (
          <div className="sticky top-16 z-10 space-y-2 border-b border-slate-200 bg-[#EDF0FF] p-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <strong>Selected Packages: {chosen.length}</strong>
              <span>Total Actual Weight: {chosen.reduce((s, p) => s + p.weight, 0).toFixed(1)} lb</span>
              <Badge variant="outline" className="bg-white">Air Packages: {air.length}</Badge>
              <Badge variant="outline" className="bg-white">Sea Packages: {sea.length}</Badge>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelected([])}>Clear selection</Button>
                {mixed ? <Button size="sm" disabled className={orange}>Create Manifest</Button> : <Button size="sm" asChild className={orange}><Link href={manifestUrl}>Create Manifest</Link></Button>}
              </div>
            </div>
            {mixed && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-100 p-2 text-xs text-amber-900">
                <AlertTriangle size={15} />Separate shipping manifests are required for Air and Sea packages.
                <Button size="sm" variant="outline" onClick={() => setSelected(air.map(p => p.id))}>Select Air Only ({air.length})</Button>
                <Button size="sm" variant="outline" onClick={() => setSelected(sea.map(p => p.id))}>Select Sea Only ({sea.length})</Button>
              </div>
            )}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="space-y-2 p-3">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-11" />)}</div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center text-sm">{error}<Button variant="outline" onClick={() => setReload(x => x + 1)}>Retry</Button></div>
        ) : !visible.length ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <Package size={28} className="text-slate-400" />
            <strong className="text-sm">No matching packages found</strong>
            <p className="text-xs text-slate-500">Adjust your search or filter criteria to view warehouse packages.</p>
            <Button onClick={reset} className={navy}>Clear filters</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="text-xs">
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="w-10 px-3">
                    <input type="checkbox" className="accent-[#0A1F44]" aria-label="Select eligible packages on page" checked={allChecked} disabled={!selectable.length} onChange={() => setSelected(s => allChecked ? s.filter(id => !selectable.some(p => p.id === id)) : [...new Set([...s, ...selectable.map(p => p.id)])])} />
                  </TableHead>
                  <TableHead className={th}>Package / Sorreil Tracking</TableHead>
                  <TableHead className={th}>Customer / Mailbox</TableHead>
                  <TableHead className={th}>Item / Retailer Tracking</TableHead>
                  <TableHead className={th}>{hidden.includes('Dimensions') ? 'Weight' : 'Weight / Dimensions'}</TableHead>
                  <TableHead className={th}>Shipping / Received</TableHead>
                  <TableHead className={th}>Status</TableHead>
                  {!hidden.includes('Invoice') && <TableHead className={th}>Invoice</TableHead>}
                  {!hidden.includes('Payment') && <TableHead className={th}>Payment</TableHead>}
                  <TableHead className={`${th} text-right`}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(p => (
                  <TableRow key={p.id} className={selected.includes(p.id) ? 'bg-[#EDF0FF]' : 'hover:bg-slate-50'}>
                    <TableCell className={td}>
                      <input type="checkbox" className="accent-[#0A1F44]" aria-label={`Select ${p.id}`} disabled={!eligible(p)} checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                    </TableCell>
                    <TableCell className={td}>
                      <button title={p.id} className="block max-w-36 truncate font-mono font-semibold text-[#0A1F44] hover:underline" onClick={() => setDetail(p)}>{p.id}</button>
                      <p title={p.trackingId} className={`${sub} max-w-36 truncate font-mono`}>{p.trackingId}</p>
                    </TableCell>
                    <TableCell className={td}>
                      <button className="block whitespace-nowrap font-semibold text-[#0A1F44] hover:underline" onClick={() => setDetail(p)}>{p.customer}</button>
                      <p className={`${sub} whitespace-nowrap font-mono`}>{p.mailbox}</p>
                    </TableCell>
                    <TableCell className={td}>
                      <p title={p.item} className="max-w-40 truncate">{p.item}</p>
                      <p title={p.tracking} className={`${sub} max-w-40 truncate font-mono`}>{p.tracking}</p>
                    </TableCell>
                    <TableCell className={`${td} whitespace-nowrap`}>
                      <p className="font-medium tabular-nums">{p.weight.toFixed(1)} lb</p>
                      {!hidden.includes('Dimensions') && <p className={sub}>{p.dimensions}</p>}
                    </TableCell>
                    <TableCell className={`${td} whitespace-nowrap`}>
                      <p className="flex items-center gap-1 font-medium">{p.method === 'Air' ? <Plane size={13} /> : <Ship size={13} />}{p.method}</p>
                      <p className={sub}>{receivedDay(p)}</p>
                    </TableCell>
                    <TableCell className={td}><Badge className={`rounded-full border-0 ${badgeColors[p.status]}`}>{p.status}</Badge></TableCell>
                    {!hidden.includes('Invoice') && <TableCell className={`${td} whitespace-nowrap`}>{p.invoice}</TableCell>}
                    {!hidden.includes('Payment') && <TableCell className={td}><PackagePaymentInfo packageId={p.id} scope="admin" /></TableCell>}
                    <TableCell className={`${td} text-right`}>
                      <Button size="sm" variant="outline" className="h-8 rounded-lg text-xs" aria-label={`Details for ${p.id}`} onClick={() => setDetail(p)}><Eye size={14} />View</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-3 py-2.5 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span>Showing {filtered.length ? (current - 1) * size + 1 : 0}–{Math.min(current * size, filtered.length)} of {filtered.length} records</span>
            <label>Rows per page: <select className="rounded-md border border-slate-200 bg-white p-1.5" value={size} onChange={e => setSize(Number(e.target.value))}>{[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}</select></label>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button>
            <span className="rounded-md bg-[#0A1F44] px-3 py-1.5 text-white">{current} / {pages}</span>
            <Button variant="outline" size="sm" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</Button>
          </div>
        </footer>
      </section>

      {/* Details dialog */}
      <Dialog open={!!detail} onOpenChange={v => { if (!v && !updating) { setDetail(null); setStatusError(''); } }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle className="break-all pr-6 text-base text-[#0A1F44]">Package Details — {detail?.id}</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-[#0A1F44]">Payment Information</h3>
                <PackagePaymentInfo packageId={detail.id} scope="admin" />
                {statusError && <p role="alert" className="mt-2 text-sm text-red-700">{statusError}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {([
                    ["Processing", ["Received"]],
                    ["Ready for Pickup", ["Arrived in Jamaica"]],
                    ["Out for Delivery", ["Arrived in Jamaica", "Ready for Pickup"]],
                  ] satisfies [AdminPackageStatusUpdate, string[]][]).filter(([, from]) => from.includes(detail.status)).map(([status]) => (
                    <Button key={status} variant="outline" disabled={updating} onClick={() => {
                      if (window.confirm("Set package status to " + status + "?")) void updatePackage(detail.id, status);
                    }}>Mark {status}</Button>
                  ))}
                </div>
                {detail.location === 'Florida' && ['Received', 'Processing'].includes(detail.status) && (
                  <Button className="mt-3 w-full bg-[#FF6A00] text-white hover:bg-[#E05E00]" disabled={updating} onClick={() => void updatePackage(detail.id, "Ready to Dispatch")}>
                    <CheckCircle size={16} />{updating ? 'Updating...' : 'Mark Ready to Dispatch'}
                  </Button>
                )}
              </div>
              <PackageOperations key={detail.id} parcel={detail} onUpdated={parcel => { setDetail(parcel); setRows(rows => rows.map(row => row.id === parcel.id ? parcel : row)); }} />
              <dl className="grid grid-cols-1 gap-x-4 rounded-xl border border-slate-200 px-4 py-1 sm:grid-cols-2">
                {Object.entries(detail).filter(([k]) => !['payment', 'handover'].includes(k)).map(([k, v]) => (
                  <div key={k} className="min-w-0 border-b border-slate-100 py-2">
                    <dt className="text-[11px] capitalize text-slate-500">{k.replace(/([A-Z])/g, ' $1')}</dt>
                    <dd className="break-all text-xs font-semibold">{String(v ?? "")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}