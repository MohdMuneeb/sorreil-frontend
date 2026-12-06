"use client";
import { encodeAttachment } from "@/lib/attachment";

import { getDeliveryCode, type DeliveryCode } from "@/api/deliveryCodes.api";
import { useEffect, useState, type ReactNode } from 'react';
import Link from "@/components/shared/AdminLink";
import { usePortalSearchParams } from "@/hooks/usePortalSearchParams";
import { ScanLine, Search, Package, CheckCircle2, Scale, Camera, ArrowRight, AlertTriangle, UserRound, KeyRound, Ruler, Receipt as ReceiptIcon, FileText, RefreshCw, Warehouse, Circle, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/portal-ui/card';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Label } from '@/components/portal-ui/label';
import { Checkbox } from '@/components/portal-ui/checkbox';
import { Badge } from '@/components/portal-ui/badge';
import { Textarea } from '@/components/portal-ui/textarea';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/portal-ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/portal-ui/table';
import { listAdminPreAlerts } from '@/api/adminPreAlerts.api';
import { estimate, listReceipts, receiveParcel } from '@/api/receiving.api';
import type { AdminPreAlert } from '@/types/adminPreAlert';
import type { Receipt, ShippingMethod } from '@/types/receiving';

const panel = 'min-w-0 gap-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-sm';
const body = 'space-y-4 p-5';
const field = 'h-11 rounded-lg border-slate-200 bg-white focus-visible:ring-[#FF6A00]/40';
const navy = 'bg-[#0A1F44] text-white hover:bg-[#1D2F55]';
const orange = 'bg-[#FF6A00] font-semibold text-[#0A1F44] hover:bg-[#e05e00]';
const upcoming = '/admin/warehouse/upcoming-parcels';
const money = (n: number) => `$${n.toFixed(2)}`;
const empty = { weight: '', length: '', width: '', height: '' };

function SectionHeader({ icon: Icon, title, subtitle, children }: { icon: LucideIcon; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF0FF] text-[#0A1F44]"><Icon className="size-[18px]" /></span>
        <div>
          <h2 className="font-semibold text-[#0A1F44]">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AdminReceiveParcelPage() {
  const [params, setParams] = usePortalSearchParams();
  const id = params.get('preAlertId');
  const [rows, setRows] = useState<AdminPreAlert[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AdminPreAlert>();
  const [matches, setMatches] = useState<AdminPreAlert[]>([]);
  const [measure, setMeasure] = useState(empty);
  const [verified, setVerified] = useState(false);
  const [method, setMethod] = useState<ShippingMethod | ''>('');
  const [condition, setCondition] = useState('Good');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<File>();
  const [enteredCode, setEnteredCode] = useState('');
  const [approval, setApproval] = useState('');
  const [override, setOverride] = useState<ShippingMethod | ''>('');
  const [confirm, setConfirm] = useState(false);
  const [success, setSuccess] = useState<Receipt>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  function select(row?: AdminPreAlert) {
    setSelected(row); setMeasure(empty); setVerified(false); setMethod(row?.shippingMethod || '');
    setCondition('Good'); setNotes(''); setPhoto(undefined); setEnteredCode(''); setCodeConfirmed(false); setRevealCode(false); setCodeRefresh(value => value + 1); setApproval(''); setMatches([]);
    if (row) setQuery(row.tracking);
  }
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.all([listAdminPreAlerts(), listReceipts()]).then(([data, history]) => {
      if (!active) return;
      setRows(data); setReceipts(history);
      const row = data.find(r => r.id === id);
      select(row?.status === 'Accepted' ? row : undefined);
      if (id && row?.status !== 'Accepted') setError('Parcel unavailable or already received.');
    }).catch(e => { if (active) setError(String(e)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  function search() {
    setError(''); select();
    const q = query.trim().toLowerCase();
    const found = rows.filter(r => q && [r.id, r.tracking, r.mailbox].some(v => v.toLowerCase() === q));
    const eligible = found.filter(r => r.status === 'Accepted');
    if (eligible.length === 1) { select(eligible[0]); setParams({ preAlertId: eligible[0].id, tracking: eligible[0].tracking }); }
    else if (eligible.length > 1) setMatches(eligible);
    else setError(found.length ? 'Parcel is not accepted or already received.' : 'No matching pre-alert found.');
  }
  const nums = { weight: Number(measure.weight), length: Number(measure.length), width: Number(measure.width), height: Number(measure.height) };
  const measured = Object.values(nums).every(n => Number.isFinite(n) && n > 0);
  const [quote, setQuote] = useState<{ key: string; value: Awaited<ReturnType<typeof estimate>> }>();
  const [quoteError, setQuoteError] = useState('');
  const quoteKey = JSON.stringify([selected?.id, measure, method]);
  useEffect(() => {
    let active = true;
    setQuote(undefined);
    setQuoteError('');
    if (!selected || !measured || !method) return;
    const timer = setTimeout(() => {
      estimate(Number(measure.weight), Number(measure.length), Number(measure.width), Number(measure.height), method)
        .then(value => { if (active) setQuote({ key: quoteKey, value }); })
        .catch(e => { if (active) setQuoteError(e instanceof Error ? e.message : String(e)); });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [quoteKey, measured, method, selected, measure]);
  const quoteReady = quote?.key === quoteKey;
  const cost = quoteReady && quote ? quote.value : { volume: 0, chargeable: 0, rate: 0, freight: 0, handling: 0, other: 0, total: 0 };
  const [codeRefresh, setCodeRefresh] = useState(0);
  const [codeResult, setCodeResult] = useState<{ key: string; value: DeliveryCode | null; error?: string }>();
  const [codeConfirmed, setCodeConfirmed] = useState(false);
  const [revealCode, setRevealCode] = useState(false);
  const selectedId = selected?.id;
  const codeKey = selectedId + ":" + codeRefresh;

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    void getDeliveryCode(selectedId, "admin").then(
      value => { if (active) setCodeResult({ key: codeKey, value }); },
      (failure: unknown) => {
        if (active) setCodeResult({ key: codeKey, value: null,
          error: failure instanceof Error ? failure.message : "Unable to load delivery code." });
      },
    );
    return () => { active = false; };
  }, [selectedId, codeKey]);

  const currentCode = codeResult?.key === codeKey ? codeResult : undefined;
  const codeError = currentCode?.error;
  const deliveryCode = currentCode?.value;
  const codeAllowed = !!currentCode && !codeError &&
    (!deliveryCode?.required || (!!deliveryCode.code && codeConfirmed && enteredCode === deliveryCode.code));
  const valid = codeAllowed && !!selected && measured && verified && !!method && quoteReady && (condition === 'Good' || !!notes.trim()) && method === selected.shippingMethod;
  async function save() {
    if (!selected || !method || !valid || saving) return;
    setSaving(true); setError('');
    try {
      const receipt = await receiveParcel(selected.id, { ...nums, method, condition, notes, photoName: photo?.name ?? "", photo: photo ? await encodeAttachment(photo) : undefined, deliveryCode: deliveryCode?.required ? enteredCode : undefined, deliveryCodeVerified: deliveryCode?.required ? codeConfirmed : undefined, approval, verified });
      setConfirm(false); setSuccess(receipt); select();
      setReceipts(previous => [receipt, ...previous.filter(r => r.id !== receipt.id)]);
      setRows(previous => previous.filter(r => r.id !== receipt.preAlertId));
      try {
        const [history, alerts] = await Promise.all([listReceipts(), listAdminPreAlerts()]);
        setReceipts(history); setRows(alerts);
      } catch {
        setError('Receipt saved successfully, but refreshing the lists failed. Reload after signing in again if needed.');
      }
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); setConfirm(false); }
    finally { setSaving(false); }
  }
  const today = receipts.filter(r => new Date(r.receivedAt).toLocaleDateString('en-US', { timeZone: 'America/New_York' }) === new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York' }));

  // Sirf display ke liye (existing state se derive kiya hai)
  const steps = [
    { label: 'Scan parcel', done: !!selected },
    { label: 'Verify customer', done: verified },
    { label: 'Enter measurements', done: measured },
  ];
  const stats = [
    { label: 'Received Today', value: today.length, Icon: Package, tone: 'bg-blue-50 text-blue-700' },
    { label: 'Matched Pre-alerts', value: today.length, Icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Unmatched Parcels', value: '—', Icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Total Received Weight', value: `${today.reduce((s, r) => s + r.weight, 0).toFixed(1)} lb`, Icon: Scale, tone: 'bg-orange-50 text-orange-700' },
  ];

  return (
    <div className="min-w-0 space-y-5 text-sm text-slate-900">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A1F44]">Scan &amp; Receive</h1>
          <p className="mt-1 text-slate-500">Scan, verify, measure, and receive incoming customer parcels.</p>
        </div>
        <Badge variant="outline" className="gap-2 rounded-full border-slate-200 bg-white px-3 py-1.5 text-[#0A1F44]">
          <Warehouse className="size-4 text-[#FF6A00]" /> Florida Warehouse
        </Badge>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, value, Icon, tone }) => (
          <Card key={label} className={`${panel} flex-row items-center gap-3 p-4`}>
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="size-5" /></span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <strong className="text-2xl tabular-nums text-[#0A1F44]">{value}</strong>
            </div>
          </Card>
        ))}
      </div>

      {/* Scanner */}
      <section className="space-y-4 rounded-xl bg-[#0A1F44] p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold"><ScanLine className="size-5 text-[#FF6A00]" /> Parcel Barcode / Tracking Scanner</h2>
          {selected && <Badge className="gap-1 rounded-full bg-emerald-100 text-emerald-800"><CheckCircle2 className="size-3" /> Pre-alert Matched</Badge>}
        </div>
        <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); search(); }}>
          <Input className="h-12 min-w-0 flex-1 rounded-lg border-0 bg-white font-mono text-base text-[#0A1F44] focus-visible:ring-[#FF6A00]" aria-label="Tracking number or mailbox ID" value={query} onChange={e => setQuery(e.target.value)} placeholder="Scan barcode or enter tracking number" />
          <Button className={`h-12 px-6 ${orange}`} disabled={loading}><Search size={16} />Search</Button>
          <Button type="button" variant="outline" className="h-12 border-white/30 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white" onClick={() => { select(); setQuery(''); setError(''); setParams({}); }}>Clear</Button>
        </form>
        <p className="text-xs text-slate-300">Enter tracking number, pre-alert ID or Mailbox ID. Keyboard-mode scanners can submit using Enter.</p>
      </section>

      {loading && <p className="animate-pulse text-slate-500">Loading parcel details…</p>}
      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle className="size-5 shrink-0" /> {error}
        </div>
      )}

      {matches.length > 0 && (
        <Card className={panel}>
          <SectionHeader icon={Package} title="Select the physical parcel" />
          <div className="grid gap-2 p-5">
            {matches.map(r => (
              <Button key={r.id} variant="outline" className="h-auto justify-between whitespace-normal py-3 text-left hover:border-[#FF6A00]" onClick={() => setParams({ preAlertId: r.id, tracking: r.tracking })}>
                {r.customer} · {r.tracking} · {r.item}<ArrowRight className="size-4 shrink-0" />
              </Button>
            ))}
          </div>
        </Card>
      )}

      {selected && !loading && (
        <>
          {/* Progress */}
          <ol className="grid gap-2 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.label} className={`flex items-center gap-3 rounded-lg border px-4 py-3 font-medium ${s.done ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-500'}`}>
                <span className={`flex size-6 items-center justify-center rounded-full text-xs ${s.done ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>{s.done ? '✓' : i + 1}</span>
                {s.label}
              </li>
            ))}
          </ol>

          <div className="grid min-w-0 gap-4 xl:grid-cols-12">
            <div className="min-w-0 space-y-4 xl:col-span-8">
              {/* Customer */}
              <Card className={panel}>
                <SectionHeader icon={UserRound} title="Matched Customer & Pre-alert">
                  <div className="flex gap-2">
                    <Badge variant="outline" className="font-mono">{selected.id}</Badge>
                    <Badge className="bg-blue-100 text-blue-800">Accepted</Badge>
                  </div>
                </SectionHeader>
                <div className={body}>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="flex items-center gap-2 break-all rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                      <FileText className="size-4 shrink-0 text-slate-500" />
                      {selected.invoiceUrl ? <a className="underline" href={selected.invoiceUrl} target="_blank" rel="noreferrer">{selected.invoice}</a> : <span>{selected.invoice || 'No invoice attachment available'}</span>}
                    </span>
                    <Link className="font-medium text-[#0A1F44] underline-offset-4 hover:underline" href="/admin/warehouse/pre-alerts">View Pre-alerts</Link>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
                    {[['Customer Name', selected.customer], ['Mailbox ID', selected.mailbox], ['Account Type', selected.account], ['Preferred Method', selected.shippingMethod], ['Retailer', selected.retailer], ['Carrier', selected.carrier], ['Tracking Number', selected.tracking], ['Declared Value', selected.value]].map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-xs text-slate-500">{label}</dt>
                        <dd className="mt-1 break-words font-semibold text-[#0A1F44]">{value || '—'}</dd>
                      </div>
                    ))}
                    <div className="col-span-full rounded-lg bg-slate-50 p-3">
                      <dt className="text-xs text-slate-500">Customer-Declared Item Description</dt>
                      <dd className="mt-1 break-words">{selected.item}</dd>
                    </div>
                  </dl>
                  <div className={`flex items-center gap-3 rounded-lg border p-4 ${verified ? 'border-emerald-300 bg-emerald-50' : 'border-dashed border-[#FF6A00] bg-orange-50'}`}>
                    <Checkbox id="verify" className="size-5 bg-white" checked={verified} onCheckedChange={v => setVerified(v === true)} />
                    <Label htmlFor="verify" className="flex-1 cursor-pointer font-semibold">Physical parcel and Mailbox ID verified</Label>
                  </div>
                </div>
              </Card>

              {/* Delivery code */}
              <Card className={panel}>
                <SectionHeader icon={KeyRound} title="Delivery Security Code">
                  <Badge className={deliveryCode?.code ? "bg-green-100 text-green-800" : deliveryCode?.required ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}>
                    {codeError ? "Unavailable" : !currentCode ? "Checking..." : deliveryCode?.required ? "Required" : "Not required"}
                  </Badge>
                </SectionHeader>
                <div className={body}>
                  {deliveryCode?.code ? (
                    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
                      <p className="text-xs text-amber-800">Customer-provided delivery code</p>
                      <p className="break-all font-mono text-3xl font-bold tracking-[6px] text-[#0A1F44]">{revealCode ? deliveryCode.code : "******"}</p>
                      <Button type="button" size="sm" variant="outline" onClick={() => setRevealCode(value => !value)}>{revealCode ? "Hide saved code" : "Reveal saved code"}</Button>
                      <p className="text-xs text-slate-500">
                        Updated:{" "}
                        {deliveryCode.updatedAt && new Date(deliveryCode.updatedAt).toLocaleString("en-US", { timeZone: "America/New_York" })}
                        {" (Florida time)"}
                      </p>
                      <label className="block text-xs font-medium text-amber-800">Code presented at intake
                        <Input value={enteredCode} onChange={event => {
                          setEnteredCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                          setCodeConfirmed(false);
                        }} inputMode="numeric" autoComplete="off" maxLength={6} />
                      </label>
                      {enteredCode.length === 6 && enteredCode !== deliveryCode.code &&
                        <p role="alert" className="text-xs text-red-700">The delivery security code does not match.</p>}
                      <label className="flex items-center justify-center gap-2 text-xs">
                        <input type="checkbox" checked={codeConfirmed} disabled={enteredCode !== deliveryCode.code}
                          onChange={event => setCodeConfirmed(event.target.checked)} />
                        I verified the retailer delivery security code at intake
                      </label>
                    </div>
                  ) : (
                    <p className="text-slate-500">{codeError || (!currentCode ? "Checking delivery security code..." : deliveryCode?.required ? "Delivery Security Code Required. Ask the customer to provide it before receiving." : "This parcel does not require a delivery security code.")}</p>
                  )}
                  <Button type="button" variant="outline" size="sm" className="w-fit" disabled={saving} onClick={() => { setEnteredCode(""); setCodeConfirmed(false); setRevealCode(false); setCodeRefresh(n => n + 1); }}>
                    <RefreshCw className="size-4" /> Refresh Delivery Code
                  </Button>
                </div>
              </Card>

              {/* Measurements */}
              <Card className={panel}>
                <SectionHeader icon={Ruler} title="Actual Package Measurements">
                  <Badge className="bg-orange-100 text-orange-800">Warehouse measurements</Badge>
                </SectionHeader>
                <div className={body}>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {(['weight', 'length', 'width', 'height'] as const).map((key, i) => (
                      <div key={key} className="space-y-2">
                        <Label htmlFor={key}>{['Actual Weight (lb)', 'Length (in)', 'Width (in)', 'Height (in)'][i]}</Label>
                        <Input id={key} className={`${field} text-lg font-semibold tabular-nums`} type="number" min="0.01" step="any" value={measure[key]} onChange={e => setMeasure(m => ({ ...m, [key]: e.target.value }))} placeholder="0.00" />
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[['Volumetric Weight', cost.volume], ['Chargeable Weight', cost.chargeable]].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between rounded-lg bg-[#EDF0FF] px-4 py-3 text-[#0A1F44]">
                        <span>{label}</span>
                        <strong className="text-lg tabular-nums">{quoteReady ? Number(value).toFixed(2) : '—'} lb</strong>
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="condition">Package Condition</Label>
                      <select id="condition" className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]/40" value={condition} onChange={e => setCondition(e.target.value)}>
                        {['Good', 'Damaged', 'Opened'].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="photo">Inspection photo (optional)</Label>
                      <label htmlFor="photo" className="flex min-h-11 cursor-pointer items-center justify-center gap-2 break-all rounded-lg border border-dashed border-slate-300 bg-slate-50 p-2 text-xs transition-colors hover:border-[#FF6A00] hover:bg-orange-50">
                        <Camera size={16} />{photo?.name || 'Select inspection photo'}
                      </label>
                      <input id="photo" type="file" accept="image/png,image/jpeg" className="sr-only" onChange={e => setPhoto(e.target.files?.[0])} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Internal Warehouse Notes {condition === 'Good' ? '(Optional)' : '(Required)'}</Label>
                    <Textarea id="notes" className="min-h-24 rounded-lg border-slate-200" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add bay location, repacking, or inspection notes…" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Summary */}
            <aside className="min-w-0 xl:col-span-4 xl:sticky xl:top-24 xl:self-start">
              <Card className={panel}>
                <SectionHeader icon={ReceiptIcon} title="Estimated Shipping Charges" subtitle="Live rates. Final invoice after billing approval." />
                <div className={body}>
                  {quoteError && <p role="alert" className="text-xs text-red-700">{quoteError}</p>}
                  {measured && method && !quoteReady && !quoteError && <p className="text-xs text-slate-500">Calculating shipping charges…</p>}
                  <dl className="space-y-3">
                    {[['Actual Weight', `${nums.weight.toFixed(2)} lb`], ['Volumetric Weight', `${cost.volume.toFixed(2)} lb`], ['Chargeable Weight', `${cost.chargeable.toFixed(2)} lb`], ['Selected Method', method ? `${method} Freight` : '—'], ['Applied Shipping Rate', `${money(cost.rate)} / lb`], ['Freight Charges', money(cost.freight)], ['Handling Charges', money(cost.handling)], ['Other Applicable Charges', money(cost.other)]].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-2 text-xs">
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="font-semibold tabular-nums">
                          {label === 'Selected Method'
                            ? method ? `${method} Freight` : 'Not assigned'
                            : quoteReady && method ? value : '—'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0A1F44] p-4 text-white">
                    <span className="font-medium">Estimated Total</span>
                    <span className="text-2xl font-bold tabular-nums">{quoteReady && method ? money(cost.total) : '—'}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {steps.slice(1).map(s => (
                      <li key={s.label} className={`flex items-center gap-2 ${s.done ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {s.done ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}{s.label}
                      </li>
                    ))}
                  </ul>
                  <div className="grid gap-2">
                    <Button className={`h-11 ${orange}`} disabled={!valid || saving} onClick={() => setConfirm(true)}><CheckCircle2 size={18} />Confirm Receipt</Button>
                    <Button variant="outline" className="h-11" asChild><Link href={upcoming}>Cancel</Link></Button>
                  </div>
                </div>
              </Card>
            </aside>
          </div>
        </>
      )}

      {/* Recent activity */}
      <Card className={panel}>
        <SectionHeader icon={Package} title="Recent Receiving Activity">
          <Link href="/admin/warehouse/packages" className="flex items-center gap-1 text-xs font-medium text-[#0A1F44] hover:text-[#FF6A00]">View All Packages <ArrowRight size={14} /></Link>
        </SectionHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                {['Package ID', 'Customer', 'Mailbox ID', 'Tracking Number', 'Actual Weight', 'Shipping Method', 'Received Time', 'Status'].map(h => <TableHead key={h} className="whitespace-nowrap px-4 text-xs font-semibold text-slate-500">{h}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipts.slice(0, 10).map(r => (
                <TableRow key={r.id} className="[&>td]:whitespace-nowrap [&>td]:px-4 [&>td]:py-3">
                  <TableCell title={r.id} className="font-mono text-xs">{r.id.slice(0, 12)}…</TableCell>
                  <TableCell className="font-medium">{r.customer}</TableCell>
                  <TableCell>{r.mailbox}</TableCell>
                  <TableCell className="font-mono text-xs">{r.tracking}</TableCell>
                  <TableCell className="tabular-nums">{r.weight} lb</TableCell>
                  <TableCell>{r.method}</TableCell>
                  <TableCell>{new Date(r.receivedAt).toLocaleString('en-US', { timeZone: 'America/New_York' })}</TableCell>
                  <TableCell><Badge className="rounded-full bg-green-100 text-green-800">Received at USA Warehouse</Badge></TableCell>
                </TableRow>
              ))}
              {!receipts.length && <TableRow><TableCell colSpan={8} className="py-10 text-center text-slate-500">No receiving activity yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Dialogs */}
      <Dialog open={!!override} onOpenChange={v => { if (!v) setOverride(''); }}>
        <DialogContent>
          <DialogTitle>Change Preferred Shipping Method?</DialogTitle>
          <DialogDescription>Customer preferred {selected?.shippingMethod}. Enter the customer approval reference and reason before switching.</DialogDescription>
          <Label htmlFor="approval">Approval reference and reason</Label>
          <Textarea id="approval" value={approval} onChange={e => setApproval(e.target.value)} />
          <Button className={navy} disabled={!approval.trim()} onClick={() => { setMethod(override); setOverride(''); }}>Confirm method change</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm} onOpenChange={v => { if (!saving) setConfirm(v); }}>
        <DialogContent>
          <DialogTitle className="text-[#0A1F44]">Confirm physical receipt</DialogTitle>
          <DialogDescription>Receive {selected?.tracking} for {selected?.customer} at Florida Warehouse?</DialogDescription>
          <Button className={`h-11 ${orange}`} disabled={saving || !valid} onClick={save}>{saving ? 'Saving…' : 'Confirm Receipt'}</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={!!success} onOpenChange={v => { if (!v) setSuccess(undefined); }}>
        <DialogContent>
          <DialogTitle className="flex items-center gap-2 text-green-800"><CheckCircle2 className="size-5" />Package received successfully</DialogTitle>
          <DialogDescription>Receipt saved to server. Parcel removed from Upcoming Parcels.</DialogDescription>
          <div className="space-y-2 break-all rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p>Package ID: {success?.id}</p>
            <p>Tracking ID: {success?.trackingId}</p>
            <p>Customer: {success?.customer}</p>
            <p>Weight: {success?.weight} lb · {success?.method}</p>
          </div>
          <Button className={orange} onClick={() => { setSuccess(undefined); setQuery(''); setParams({}); }}>Scan Next Parcel</Button>
          <Button variant="outline" asChild><Link href={upcoming}>Back to Upcoming Parcels</Link></Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}