"use client";

import { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, AlertCircle, Package, Search, CalendarDays, RotateCcw, Eye, FileText, FilePenLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Card } from '@/components/portal-ui/card';
import { Badge } from '@/components/portal-ui/badge';
import { Input } from '@/components/portal-ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/portal-ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/portal-ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/portal-ui/dialog';
import PreAlertDetailsDrawer from '@/admin/components/PreAlertDetailsDrawer';
import { Skeleton } from '@/components/portal-ui/skeleton';
import { downloadPreAlertInvoice, listAdminPreAlerts } from '@/api/adminPreAlerts.api';
import type { AdminPreAlert, PreAlertStatus } from '@/types/adminPreAlert';

const statuses = ['All Pre-alerts', 'Pending Review', 'Accepted', 'Correction Required', 'Received'] as const;
type Tab = typeof statuses[number];
const colors: Record<PreAlertStatus, string> = {
  'Pending Review': 'bg-[#FEF3C7] text-[#78350F]',
  Accepted: 'bg-[#DBEAFE] text-[#1E3A8A]',
  'Correction Required': 'bg-[#FFDAD6] text-[#410002]',
  Received: 'bg-[#DCFCE7] text-[#14532D]',
};
const cards = [
  { label: 'New Pre-alerts', status: 'Pending Review', Icon: BellRing },
  { label: 'Accepted', status: 'Accepted', Icon: CheckCircle2 },
  { label: 'Correction Required', status: 'Correction Required', Icon: AlertCircle },
  { label: 'Received', status: 'Received', Icon: Package },
] as const;
const headers = ['Pre-alert ID', 'Customer Name', 'Mailbox ID', 'Retailer', 'Tracking Number', 'Item Description', 'Declared Value', 'Invoice Attachment', 'Submitted Date', 'Status', 'Action'];
const dateLabel = (date: string) => new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const mono = 'block max-w-[160px] truncate font-mono text-xs text-[#6B7280]';

// ---------- Shared styles ----------
const panel = 'gap-0 rounded-xl border-[#E5E7EB] bg-white p-0 shadow-sm';
const control = 'h-10 rounded-lg border-[#E2E2E2] bg-white text-[13px] text-[#0A1F44] shadow-sm';
const selectTrigger = `${control} w-full data-[size=default]:h-10 sm:w-[160px]`;
const cell = 'whitespace-nowrap px-4 py-3.5';
const stickyAction = 'sticky right-0 border-l border-[#EEF0F3] text-right';
const rowActions = [
  { kind: 'details', label: 'View Details', Icon: Eye, tone: 'text-[#4B5563] hover:bg-[#EEF1F7] hover:text-[#0A1F44]' },
  { kind: 'invoice', label: 'Preview Invoice', Icon: FileText, tone: 'text-[#4B5563] hover:bg-[#EEF1F7] hover:text-[#0A1F44]' },
  { kind: 'accept', label: 'Accept Pre-alert', Icon: CheckCircle2, tone: 'text-green-700 hover:bg-green-50 hover:text-green-800' },
  { kind: 'correction', label: 'Request Correction', Icon: FilePenLine, tone: 'text-red-700 hover:bg-red-50 hover:text-red-800' },
] as const;

export default function AdminIncomingPreAlertsPage() {
  const [rows, setRows] = useState<AdminPreAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('Pending Review');
  const [query, setQuery] = useState('');
  const [retailer, setRetailer] = useState('all');
  const [account, setAccount] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [downloadError, setDownloadError] = useState("");
  const [action, setAction] = useState<{ row: AdminPreAlert; kind: 'details' | 'invoice' | 'accept' | 'correction' } | null>(null);
  const [notice, setNotice] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { setRows(await listAdminPreAlerts()); } catch { setError('Unable to load pre-alerts.'); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  useEffect(() => { setPage(1); }, [tab, query, retailer, account, from, to, size]);
  const count = (status: PreAlertStatus) => rows.filter(r => r.status === status).length;
  const filtered = rows.filter(r => (tab === 'All Pre-alerts' || r.status === tab) && (retailer === 'all' || r.retailer === retailer) && (account === 'all' || r.account === account) && (!from || r.date >= from) && (!to || r.date <= to) && [r.id, r.customer, r.mailbox, r.tracking, r.item].some(v => v.toLowerCase().includes(query.trim().toLowerCase())));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * size, current * size);
  function open(row: AdminPreAlert, kind: NonNullable<typeof action>['kind']) {
    setNotice('');
    setDownloadError('');
    setAction({ row, kind: kind === 'invoice' ? 'invoice' : 'details' });
  }
  function reset() { setQuery(''); setRetailer('all'); setAccount('all'); setFrom(''); setTo(''); setPage(1); }
  return (
    <main className="min-w-0 space-y-6 text-[#1A1C1C]">
      {/* Page header */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#0A1F44]">Incoming Pre-alerts</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Review and manage incoming package declarations submitted by customers.</p>
      </header>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4" aria-label="Pre-alert summary">
        {cards.map(({ label, status, Icon }) => (
          <Card key={status} className={`${panel} transition hover:-translate-y-0.5 hover:shadow-md ${tab === status ? 'border-[#0A1F44] ring-1 ring-[#0A1F44]' : ''}`}>
            <button onClick={() => setTab(status)} className="flex h-full w-full items-center justify-between gap-3 rounded-xl p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]">
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-[#6B7280]">{label}</span>
                <strong className="mt-2 block text-3xl leading-none tabular-nums text-[#0A1F44]">{loading ? '—' : count(status)}</strong>
              </span>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${colors[status]}`}><Icon size={20} /></span>
            </button>
          </Card>
        ))}
      </section>

      <Card className={`${panel} min-w-0 overflow-hidden`}>
        {/* Status tabs */}
        <div role="tablist" aria-label="Status" className="flex gap-1 overflow-x-auto border-b border-[#EEF0F3] px-3 pt-2">
          {statuses.map(s => (
            <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)} className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-[13px] font-semibold transition-colors ${tab === s ? 'border-[#FF6A00] text-[#0A1F44]' : 'border-transparent text-[#6B7280] hover:text-[#0A1F44]'}`}>
              {s}
              {(s === 'Pending Review' || s === 'Correction Required') && <Badge className={`rounded-full border-0 ${s === 'Pending Review' ? 'bg-[#FFEDE6] text-[#A14000]' : colors[s]}`}>{count(s)}</Badge>}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-[#EEF0F3] bg-[#F9FAFB] p-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-0 sm:flex-1 sm:basis-64">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9CA3AF]" />
            <Input aria-label="Search pre-alerts" className={`${control} pl-9`} placeholder="Search customer, Mailbox ID, tracking #..." value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          <Button variant="outline" className={`${control} max-w-full justify-start`} onClick={() => setDateOpen(true)}>
            <CalendarDays size={16} />
            <span className="truncate">{from || to ? `${from ? dateLabel(from) : 'Any'} – ${to ? dateLabel(to) : 'Any'}` : 'All dates'}</span>
          </Button>
          <Select value={retailer} onValueChange={setRetailer}>
            <SelectTrigger className={selectTrigger}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Retailer: All</SelectItem>
              {['Amazon', 'Walmart', 'Best Buy', 'Target', 'Shein', 'Apple'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={account} onValueChange={setAccount}>
            <SelectTrigger className={selectTrigger}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Account: All</SelectItem>
              <SelectItem value="Personal">Personal</SelectItem>
              <SelectItem value="Business">Business</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="ghost" className="h-10 rounded-lg text-[13px] text-[#6B7280] hover:text-[#0A1F44]" onClick={reset}>
            <RotateCcw size={15} />Reset filters
          </Button>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}</div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-[#FEE2E2] text-red-700"><AlertCircle /></span>
            <p className="font-semibold text-[#0A1F44]">{error}</p>
            <Button variant="outline" onClick={load}>Retry</Button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[1150px] text-[13px]">
              <TableHeader className="bg-[#F9FAFB]">
                <TableRow className="hover:bg-transparent">
                  {headers.map(h => <TableHead key={h} className={`h-11 whitespace-nowrap px-4 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] ${h === 'Action' ? `${stickyAction} bg-[#F9FAFB]` : ''}`}>{h}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(r => (
                  <TableRow key={r.id} className="group hover:bg-[#F9FAFB]">
                    <TableCell className={cell}><button title={r.id} className="block max-w-[150px] truncate font-mono text-xs font-semibold text-[#0A1F44] hover:underline" onClick={() => open(r, 'details')}>{r.id}</button></TableCell>
                    <TableCell className={`${cell} font-semibold text-[#0A1F44]`}>{r.customer}</TableCell>
                    <TableCell className={cell}><span className={mono} title={r.mailbox}>{r.mailbox}</span></TableCell>
                    <TableCell className={cell}>{r.retailer}</TableCell>
                    <TableCell className={cell}><span className={mono} title={r.tracking}>{r.tracking}</span></TableCell>
                    <TableCell className={`${cell} text-[#4B5563]`}><span className="block max-w-[180px] truncate" title={r.item}>{r.item}</span></TableCell>
                    <TableCell className={`${cell} font-semibold tabular-nums`}>{r.value}</TableCell>
                    <TableCell className={cell}>
                      <button onClick={() => open(r, 'invoice')} title={r.invoice} className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-xs text-[#0A1F44] hover:border-[#0A1F44]">
                        <FileText size={14} className="shrink-0 text-[#BA1A1A]" />
                        <span className="max-w-[130px] truncate">{r.invoice}</span>
                      </button>
                    </TableCell>
                    <TableCell className={`${cell} text-[#6B7280]`}>{dateLabel(r.date)}</TableCell>
                    <TableCell className={cell}><Badge className={`rounded-full border-0 px-2.5 py-1 ${colors[r.status]}`}>{r.status}</Badge></TableCell>
                    <TableCell className={`${cell} ${stickyAction} bg-white group-hover:bg-[#F9FAFB]`}>
                      <div className="flex justify-end gap-1">
                        {rowActions.map(({ kind, label, Icon, tone }) => (
                          <Button key={kind} variant="ghost" size="icon" className={`size-8 rounded-lg ${tone}`} title={label} aria-label={`${label} ${r.id}`} disabled={(kind === 'accept' || kind === 'correction') && r.status !== 'Pending Review'} onClick={() => open(r, kind)}>
                            <Icon size={17} />
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!visible.length && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={11} className="h-48 text-[#6B7280]">
                      {/* Kept in view even when the wide table is scrolled */}
                      <div className="sticky left-0 flex w-[min(100%,calc(100vw-8rem))] flex-col items-center gap-2">
                        <span className="grid size-12 place-items-center rounded-full bg-[#F3F4F6]"><Package size={20} /></span>
                        No pre-alerts found.
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        <footer className="flex flex-col items-center gap-3 border-t border-[#EEF0F3] bg-[#F9FAFB] p-4 text-[13px] text-[#6B7280] md:flex-row md:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>Showing {filtered.length ? (current - 1) * size + 1 : 0}–{Math.min(current * size, filtered.length)} of {filtered.length} records</span>
            <span>Rows per page:</span>
            <Select value={String(size)} onValueChange={v => setSize(Number(v))}>
              <SelectTrigger className="h-9 w-20 rounded-lg bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>{[10, 25, 50].map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="outline" className="h-9 rounded-lg bg-white" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft />Previous</Button>
            <Button size="sm" className="h-9 min-w-9 rounded-lg bg-[#0A1F44] text-white" aria-current="page">{current}</Button>
            <Button size="sm" variant="outline" className="h-9 rounded-lg bg-white" disabled={current === pages} onClick={() => setPage(current + 1)}>Next<ChevronRight /></Button>
          </div>
        </footer>
      </Card>

      {/* Date range dialog */}
      <Dialog open={dateOpen} onOpenChange={setDateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#0A1F44]">Submitted date range</DialogTitle>
            <DialogDescription>Filter declarations by submission date.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium text-[#0A1F44]">From<Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
            <label className="space-y-1.5 text-sm font-medium text-[#0A1F44]">To<Input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
          </div>
          <DialogFooter><Button className="bg-[#0A1F44] text-white hover:bg-[#14305F]" disabled={!!from && !!to && from > to} onClick={() => setDateOpen(false)}>Done</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      {action?.kind === 'details' && <PreAlertDetailsDrawer key={action.row.id} row={action.row} onClose={() => setAction(null)} onUpdated={(updated, message) => { setRows(updated); setAction(null); setNotice(message); }} />}
      <Dialog open={action?.kind === 'invoice'} onOpenChange={v => { if (!v) setAction(null); }}>
        <DialogContent>{downloadError && <p role="alert">{downloadError}</p>}<DialogHeader><DialogTitle>Invoice attachment</DialogTitle><DialogDescription>{action?.row.invoice}</DialogDescription></DialogHeader>
          {action?.row.invoiceUrl ? <Button variant="outline" onClick={async () => { try { await downloadPreAlertInvoice(action.row); } catch (failure) { setDownloadError(failure instanceof Error ? failure.message : "Unable to download invoice."); } }}>Download invoice</Button> : <p className="text-sm text-gray-500">Invoice file unavailable.</p>}
        </DialogContent>
      </Dialog>
      {notice && <div role="status" className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-lg bg-[#0A1F44] p-3 text-sm text-white shadow-lg"><CheckCircle2 className="shrink-0 text-[#FF6A00]" size={20} />{notice}<button className="ml-2 underline" onClick={() => setNotice('')}>Dismiss</button></div>}
    </main>
  );
}