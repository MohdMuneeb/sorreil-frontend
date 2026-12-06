"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronDown, FileText, Lock, Upload, Loader2, Plane, Plus, Ship, Trash2 } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { getSession } from "@/api/auth.api";
import { createPreAlert, downloadPreAlertInvoice, getPreAlert, resubmitPreAlert } from '@/api/preAlerts.api';
import { useApiResource } from "@/hooks/useApiResource";
import type { PreAlert } from "@/types/preAlert";
import { estimateShipping, type ShippingInput, type ShippingQuote } from '@/api/shippingCalculator.api';

const panel = 'rounded-xl border border-[#E2E2E2] bg-white shadow-sm';
const field = 'h-10 w-full min-w-0 rounded-lg border border-[#E2E2E2] bg-white px-3 text-[13px] font-normal text-[#1A1C1C]';
const orange = 'min-h-10 rounded-lg bg-[#FF6A00] px-5 text-[13px] font-semibold text-[#0A1F44] hover:bg-[#E05E00]';
const outline = 'min-h-9 rounded-lg border-[#E2E2E2] bg-white text-xs font-semibold text-[#0A1F44]';
const muted = 'text-xs leading-[18px] text-[#5D5F5F]';
const carriers = ["UPS", "FedEx", "USPS", "DHL", "Amazon Logistics", "Not sure"];
const retailers = ["Amazon", "Walmart", "eBay", "Target"];
const initial = { retailer: '', carrier: '', otherStore: '', otherCarrier: '', tracking: '', order: '', notes: '', shippingPreference: '' };
let sequence = 0;
const blank = () => ({ id: ++sequence, description: '', quantity: '1', value: '' });
type Item = ReturnType<typeof blank>;

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-1">
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#0A1F44]">
      <span>{label} {required && <span className="text-[#BA1A1A]">*</span>}</span>
      {children}
    </label>
    {error && <p role="alert" className="text-xs text-[#BA1A1A]">{error}</p>}
  </div>;
}

function Heading({ step, title, subtitle }: { step: number; title: string; subtitle: string }) {
  return <div className="flex items-start gap-3">
    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#0A1F44] text-xs font-bold text-white">{step}</span>
    <div>
      <h2 className="text-[15px] font-semibold text-[#0A1F44]">{title}</h2>
      <p className={muted}>{subtitle}</p>
    </div>
  </div>;
}

function Help({ title, children }: { title: string; children: ReactNode }) {
  return <details className="group">
    <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-[#0A1F44] hover:underline">
      {title}<ChevronDown size={14} className="shrink-0 transition group-open:rotate-180" />
    </summary>
    <p className={`${muted} mt-2 rounded-lg bg-[#F5F7FB] p-3`}>{children}</p>
  </details>;
}

export function ExistingPreAlertPage({ id, editing }: { id: string; editing: boolean }) {
  const load = useCallback(() => getPreAlert(id), [id]);
  const { data: alert, error } = useApiResource(load);
  const [downloadError, setDownloadError] = useState("");
  if (error) return <p role="alert">{error}</p>;
  if (!alert) return <p role="status">Loading pre-alert...</p>;
  if (editing && alert.status === "Correction Required") {
    return <CreatePreAlertPage key={id} correction={alert} />;
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 p-4">
      <Link href="/customer/pre-alerts">Back to Pre-alerts</Link>
      <section className={panel + " space-y-2 p-4"}>
        <h1 className="text-xl font-semibold">Pre-alert {alert.id}</h1>
        <p>{alert.product} at {alert.retailer}</p>
        <p>Tracking number {alert.trackingNumber}</p>
        <p>{alert.status}</p>
        {alert.invoice?.url && <Button variant="outline" onClick={() => {
          if (!alert.invoice) return;
          setDownloadError("");
          void downloadPreAlertInvoice(alert.invoice).catch((failure: unknown) => setDownloadError(failure instanceof Error ? failure.message : "Download failed."));
        }}>Download invoice</Button>}
        {downloadError && <p role="alert">{downloadError}</p>}
        {alert.correctionNote && <p>{alert.correctionNote}</p>}
      </section>
    </main>
  );
}

export default function CreatePreAlertPage({ correction }: { correction?: PreAlert }) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({
    ...initial,
    retailer: correction && retailers.includes(correction.retailer)
      ? correction.retailer : correction ? "Other" : "",
    otherStore: correction?.retailer ?? "",
    carrier: correction?.carrier ? (carriers.includes(correction.carrier) ? correction.carrier : "Other") : "",
    otherCarrier: correction?.carrier ?? "",
    order: correction?.orderNumber ?? "",
    notes: correction?.notes ?? "",
    tracking: correction?.trackingNumber ?? "",
    shippingPreference: correction?.shippingPreference ?? "",
  }));
  const [measurements, setMeasurements] = useState({ weight: '', length: '', width: '', height: '' });
  const [weightUnit, setWeightUnit] = useState<ShippingInput['weightUnit']>('lbs');
  const [dimensionUnit, setDimensionUnit] = useState<ShippingInput['dimensionUnit']>('in');
  const [items, setItems] = useState<Item[]>(() => correction?.items?.length ? correction.items.map(item => ({ ...blank(), description: item.description, quantity: String(item.quantity), value: String(item.value) })) : [{ ...blank(), description: correction?.product ?? "" }]);
  const [deliveryCodeRequired, setDeliveryCodeRequired] = useState(correction?.deliveryCodeRequired === true);
  const [invoice, setInvoice] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (key: keyof typeof initial, value: string) => setForm(f => ({ ...f, [key]: value }));
  const update = (id: number, key: 'description' | 'quantity' | 'value', value: string) => setItems(rows => rows.map(r => r.id === id ? { ...r, [key]: value } : r));
  const total = items.reduce((sum, i) => sum + (Number(i.value) || 0), 0);
  const validMeasurements = Object.values(measurements).every(v => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) > 0);
  const [quotes, setQuotes] = useState<ShippingQuote[]>([]);
  const [quoteError, setQuoteError] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);

  useEffect(() => {
    setQuotes([]);
    setQuoteError("");
    setQuoteLoading(validMeasurements);
    if (!validMeasurements) return;

    let active = true;
    const timeout = window.setTimeout(() => {
      void estimateShipping({ weight: Number(measurements.weight), length: Number(measurements.length), width: Number(measurements.width), height: Number(measurements.height), weightUnit, dimensionUnit, declaredValue: total, currency: 'USD' }).then(
        result => { if (active) setQuotes(result); },
        () => { if (active) setQuoteError("Unable to load shipping estimates."); }
      ).finally(() => { if (active) setQuoteLoading(false); });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [validMeasurements, measurements, weightUnit, dimensionUnit, total]);
  const dirty = deliveryCodeRequired !== (correction?.deliveryCodeRequired === true) || Object.values(measurements).some(Boolean) || Object.values(form).some(Boolean) || items.some(i => i.description || i.value || i.quantity !== '1') || items.length > 1 || !!invoice;
  const back = () => dirty ? setDiscard(true) : router.push('/customer/pre-alerts');
  function attach(file?: File) { if (!file) return; if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) { setErrors(e => ({ ...e, invoice: 'Choose a PDF, JPG or PNG file.' })); return; } setInvoice(file);  setErrors(e => ({ ...e, invoice: '' })); }
  function validate() { const e: Record<string, string> = {}; if (!form.retailer || (form.retailer === 'Other' && !form.otherStore.trim())) e.retailer = 'Select or enter your retailer.'; if (form.carrier === 'Other' && !form.otherCarrier.trim()) e.carrier = 'Enter the carrier name.'; if (!form.tracking.trim()) e.tracking = 'Enter your tracking number.'; items.forEach(i => { if (!i.description.trim()) e[`desc${i.id}`] = 'Enter a product description.'; if (!Number.isInteger(Number(i.quantity)) || Number(i.quantity) < 1) e[`qty${i.id}`] = 'Enter a valid quantity.'; if (!Number.isFinite(Number(i.value)) || Number(i.value) < 0 || !i.value.trim()) e[`value${i.id}`] = 'Enter a valid purchase value.'; }); if (!['Air Freight', 'Sea Freight'].includes(form.shippingPreference)) e.shippingPreference = 'Select Air Freight or Sea Freight.'; if (!invoice && !correction?.invoice?.url) e.invoice = 'Upload your purchase invoice.'; return e; }
  async function submit(e: FormEvent) { e.preventDefault(); if (!canSubmit) return; const issues = validate(); setErrors(issues); const attachment = invoice ?? correction?.invoice; if (Object.keys(issues).length || !attachment) return; setBusy(true); try { const send = correction ? resubmitPreAlert.bind(null, correction.id) : createPreAlert; await send({ retailer: form.retailer === 'Other' ? form.otherStore.trim() : form.retailer, carrier: form.carrier === 'Other' ? form.otherCarrier.trim() : form.carrier || 'Not sure', trackingNumber: form.tracking.trim(), orderNumber: form.order, notes: form.notes, shippingPreference: form.shippingPreference === 'Air Freight' ? 'Air Freight' : 'Sea Freight', items: items.map(i => ({ description: i.description.trim(), quantity: Number(i.quantity), value: Number(i.value) })), invoice: attachment, deliveryCodeRequired }); router.push('/customer/pre-alerts'); } catch (error) { setErrors({ submit: error instanceof Error ? error.message : 'Unable to submit your pre-alert.' }); } finally { setBusy(false); } }
  const loading = busy;
  const canSubmit = !loading && !!form.shippingPreference && (Boolean(correction) || deliveryCodeRequired);
  const mailbox = getSession('customer')?.mailboxId;
  const card = `${panel} flex min-w-0 flex-col gap-4 p-4 sm:p-5`;

  return <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 p-4 pb-24 text-[13px] leading-[18px] text-[#1A1C1C] sm:p-5 lg:pb-6">
    <header className="flex flex-col gap-2">
      <button type="button" onClick={back} className="inline-flex items-center gap-1 self-start text-xs font-semibold text-[#0A1F44] hover:underline"><ArrowLeft size={15} />Back to Pre-alerts</button>
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">{correction ? "Update Pre-alert" : "Create Pre-alert"}</h1>
        <p className="mt-0.5 text-[13px] text-[#5D5F5F]">Tell us about your package before it arrives at our USA warehouse.</p>
      </div>
    </header>

    {correction?.correctionNote && <p className={panel + " p-4"}>{correction.correctionNote}</p>}
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
      <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4 xl:col-span-8">
        {/* Smart Mailbox */}
        <div className="flex items-start gap-3 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#17366E] p-4 text-white">
          <span className="rounded-lg bg-[#FF6A00] p-2 text-[#0A1F44]"><Lock size={16} /></span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-sm">Your Smart Mailbox</strong>
              <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs">{mailbox ?? "Mailbox unavailable"}</span>
            </div>
            <p className="mt-0.5 text-xs text-gray-200">Florida, United States</p>
            <p className="text-xs text-gray-300">This pre-alert will be linked to your assigned Smart Mailbox.</p>
          </div>
        </div>

        {/* 1. Shipment */}
        <section className={card}>
          <Heading step={1} title="Shipment information" subtitle="Enter the tracking details provided by your online store." />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Retailer / Online Store" required error={errors.retailer}>
              <select className={field} value={form.retailer} onChange={e => set('retailer', e.target.value)}><option value="">Select retailer</option>{[...retailers, 'Other'].map(v => <option key={v}>{v}</option>)}</select>
            </Field>
            <Field label="Shipping Carrier">
              <select className={field} value={form.carrier} onChange={e => set('carrier', e.target.value)}><option value="">Select carrier (optional)</option>{['UPS', 'FedEx', 'USPS', 'DHL', 'Amazon Logistics', 'Other', 'Not sure'].map(v => <option key={v}>{v}</option>)}</select>
            </Field>
            {form.retailer === 'Other' && <Field label="Store Name" required><Input className={field} placeholder="Enter online store name" value={form.otherStore} onChange={e => set('otherStore', e.target.value)} /></Field>}
            {form.carrier === 'Other' && <Field label="Carrier Name" error={errors.carrier}><Input className={field} placeholder="Enter carrier name" value={form.otherCarrier} onChange={e => set('otherCarrier', e.target.value)} /></Field>}
            <Field label="Tracking Number" required error={errors.tracking}><Input className={`${field} font-mono`} placeholder="Enter retailer tracking number" value={form.tracking} onChange={e => set('tracking', e.target.value)} /></Field>
            <Field label="Order Number (Optional)"><Input className={`${field} font-mono`} placeholder="Enter order number" value={form.order} onChange={e => set('order', e.target.value)} /></Field>
          </div>
          <p className={muted}>Use the shipment tracking number provided by your retailer, not your order number.</p>
          <Help title="Where can I find my tracking number?">Check your retailer's shipment confirmation email or open the order details in your online shopping account. Look for the tracking number associated with your shipment. If your order has not shipped yet, please return once the tracking number is available.</Help>
        </section>

        {/* 2. Package and invoice */}
        <section className={card}>
          <Heading step={2} title="Package information" subtitle="Tell us what is inside your package." />
          {items.map((item, index) => <div key={item.id} className={index ? 'rounded-lg border border-[#E2E2E2] bg-[#FAFBFC] p-3' : ''}>
            {index === 1 && <div className="mb-3 flex flex-wrap justify-between gap-2 font-semibold text-[#0A1F44]"><span>Additional items in this package</span><span className="font-mono text-xs">Combined Value: USD {total.toFixed(2)}</span></div>}
            <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-12">
              <div className="sm:col-span-6"><Field label="Product Description" required error={errors[`desc${item.id}`]}><Input className={field} placeholder="e.g. Men's shoes, clothing, headphones" value={item.description} onChange={e => update(item.id, 'description', e.target.value)} /></Field></div>
              <div className="sm:col-span-2"><Field label="Quantity" required error={errors[`qty${item.id}`]}><Input className={field} type="number" min="1" step="1" value={item.quantity} onChange={e => update(item.id, 'quantity', e.target.value)} /></Field></div>
              <div className="sm:col-span-4"><Field label="Total Purchase Value" required error={errors[`value${item.id}`]}>
                <div className="flex">
                  <span className="flex items-center rounded-l-lg border border-r-0 border-[#E2E2E2] bg-[#F8F8F8] px-2 font-mono text-[#5D5F5F]">USD</span>
                  <Input className={`${field} rounded-l-none font-mono`} type="number" min="0" step="0.01" placeholder="80.00" value={item.value} onChange={e => update(item.id, 'value', e.target.value)} />
                </div>
              </Field></div>
            </div>
            {index > 0 && <button type="button" onClick={() => setItems(rows => rows.filter(r => r.id !== item.id))} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#BA1A1A] hover:underline"><Trash2 size={13} />Remove item</button>}
          </div>)}
          <p className={muted}>Enter the actual purchase value of the items included in this package.</p>
          <Button type="button" variant="outline" className={`${outline} gap-1 self-start border-dashed`} onClick={() => setItems(rows => [...rows, blank()])}><Plus size={14} />Add Another Item</Button>

          <div className="flex flex-col gap-2 border-t border-[#EEEEEE] pt-4">
            <p className="text-xs font-semibold text-[#0A1F44]">Purchase invoice <span className="text-[#BA1A1A]">*</span></p>
            <p className={muted}>Upload your purchase invoice or order receipt showing the purchased items and their value.</p>
            {!invoice && correction?.invoice?.url && <p role="status">Keeping {correction.invoice.name}. Select a file to replace it.</p>}
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" aria-label="Purchase invoice" onChange={e => attach(e.target.files?.[0])} />
            {invoice ? <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-green-200 bg-green-50 p-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText size={20} className="shrink-0 text-green-700" />
                <div className="min-w-0">
                  <p className="break-all font-mono text-[#0A1F44]">{invoice.name}</p>
                  <p className={muted}>{invoice ? `${Math.ceil(invoice.size / 1024)} KB · Selected` : ''}</p>
                </div>
              </div>
              <button type="button" className="text-xs font-semibold text-[#BA1A1A] hover:underline" onClick={() => { setInvoice(null);  if (fileRef.current) fileRef.current.value = ''; }}>Remove</button>
            </div> : <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); attach(e.dataTransfer.files[0]); }} className={`flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition ${drag ? 'border-[#FF6A00] bg-[#FFEDE6]' : 'border-[#D5D9E2] bg-[#FAFBFC]'}`}>
              <span className="rounded-full bg-[#FFF0E5] p-2.5 text-[#FF6A00]"><Upload size={20} /></span>
              <p className="font-semibold text-[#0A1F44]">Click to upload or drag and drop</p>
              <p className={muted}>Supported file types: PDF, JPG, PNG · Configured max file size</p>
              <Button type="button" variant="outline" className={outline} onClick={() => fileRef.current?.click()}>Browse Files</Button>
            </div>}
            {errors.invoice && <p role="alert" className="text-xs text-[#BA1A1A]">{errors.invoice}</p>}
            <Help title="What document should I upload?">Upload a readable purchase invoice or order receipt that shows the retailer, purchased items, and purchase value.</Help>
          </div>

          <Field label="Additional notes (optional)"><textarea rows={2} className={`${field} h-auto py-2`} placeholder="Anything we should know about your package?" value={form.notes} onChange={e => set('notes', e.target.value)} /></Field>
        </section>

        <label className={card + " flex-row items-center"}>
          <input type="checkbox" checked={deliveryCodeRequired} required={!correction} disabled={correction?.deliveryCodeRequired === true}
            onChange={event => setDeliveryCodeRequired(event.target.checked)} />
          <span>Delivery Security Code Required <span className={muted}>{correction ? "You can add the code after submitting the correction." : "Check this box to submit your pre-alert. Add the six-digit retailer code before the warehouse can receive your parcel."}</span></span>
        </label>

        {/* 3. Shipping preference */}
        <fieldset className={card}>
          <legend className="sr-only">Shipping Preference (required)</legend>
          <Heading step={3} title="Shipping Preference *" subtitle="Choose how you would like your package shipped from the USA to Jamaica." />

          <div className="flex flex-col gap-3 rounded-lg bg-[#F5F7FB] p-3 sm:p-4">
            <div>
              <h3 className="text-[13px] font-semibold text-[#0A1F44]">Shipping Cost Estimate (Optional)</h3>
              <p className={muted}>Enter estimated weight and dimensions to compare both shipping methods. Prices update automatically.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Estimated Package Weight">
                <div className="flex gap-2">
                  <Input type="number" min="0.01" step="any" className={field} placeholder="0.0" value={measurements.weight} onChange={e => setMeasurements(v => ({ ...v, weight: e.target.value }))} />
                  <select aria-label="Weight unit" className={`${field} max-w-20`} value={weightUnit} onChange={e => setWeightUnit(e.target.value as ShippingInput['weightUnit'])}><option value="lbs">LB</option><option value="kg">KG</option></select>
                </div>
              </Field>
              <Field label="Dimension Unit"><select className={field} value={dimensionUnit} onChange={e => setDimensionUnit(e.target.value as ShippingInput['dimensionUnit'])}><option value="in">Inches</option><option value="cm">Centimeters</option></select></Field>
            </div>
            <div className="grid grid-cols-3 gap-2">{(['length', 'width', 'height'] as const).map(key => <Field key={key} label={key[0].toUpperCase() + key.slice(1)}><Input type="number" min="0.01" step="any" className={field} placeholder="0.0" value={measurements[key]} onChange={e => setMeasurements(v => ({ ...v, [key]: e.target.value }))} /></Field>)}</div>
            <p className={muted}>Declared purchase value: USD {total.toFixed(2)}. {validMeasurements ? 'Estimates include freight and handling.' : 'Enter positive weight and all three dimensions to view estimates, or skip this calculator.'}</p>
            {quoteLoading && <p role="status">Calculating estimates...</p>}
            {quoteError && <p role="alert">{quoteError}</p>}
            <Button type="button" variant="outline" className={`${outline} self-start`} onClick={() => setMeasurements({ weight: '', length: '', width: '', height: '' })}>Reset estimate</Button>
          </div>

          <div className="grid items-start gap-3 sm:grid-cols-2">
            {([{ value: 'Air Freight', Icon: Plane, description: 'Faster delivery', detail: 'Ideal for urgent packages' }, { value: 'Sea Freight', Icon: Ship, description: 'More economical', detail: 'Ideal for larger packages' }]).map(({ value, Icon, description, detail }) => (
              <label key={value} className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-[#FF6A00] ${form.shippingPreference === value ? 'border-[#FF6A00] bg-[#FFF7F1]' : 'border-[#E2E2E2] bg-white hover:border-[#FFB380]'}`}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="rounded-lg bg-[#EDF0FF] p-2 text-[#0A1F44]"><Icon size={20} /></span>
                  <input type="radio" name="shippingPreference" value={value} required checked={form.shippingPreference === value} onChange={() => { set('shippingPreference', value); setErrors(e => ({ ...e, shippingPreference: '' })); }} className="size-4 accent-[#FF6A00]" />
                </div>
                <strong className="text-sm text-[#0A1F44]">{value}</strong>
                <span>{description}</span>
                <span className={muted}>{detail}</span>
                {quotes.filter(q => q.method === (value === 'Air Freight' ? 'air' : 'sea')).map(q => <div key={q.method} className="mt-2 flex flex-col gap-1 border-t border-[#E2E2E2] pt-3">
                  <span className={muted}>Estimated shipping cost</span>
                  <strong className="text-2xl leading-8 text-[#0A1F44]">USD {q.total.toFixed(2)}</strong>
                  <span className={muted}>Chargeable weight: {q.chargeable.toFixed(2)} LB</span>
                  <details className="mt-1 text-xs">
                    <summary className="cursor-pointer font-semibold text-[#0A1F44]">View breakdown</summary>
                    <div className="mt-2 space-y-1"><p>Actual weight: {q.actual.toFixed(2)} LB</p><p>Volumetric weight: {q.volumetric.toFixed(2)} LB</p><p>Freight: USD {q.freight.toFixed(2)}</p><p>Handling: USD {q.handling.toFixed(2)}</p></div>
                  </details>
                </div>)}
              </label>
            ))}
          </div>
          {errors.shippingPreference && <p role="alert" className="text-xs text-[#BA1A1A]">{errors.shippingPreference}</p>}
          <p className={muted}>Use the shipping method matching the mailbox address used for your order. Estimates exclude customs duties, GCT and other government taxes. Actual measurements are verified in Florida; the final invoice is issued after Jamaica processing and approval. Prototype rates are not approved tariffs.</p>
        </fieldset>

        {errors.submit && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-[#BA1A1A]">{errors.submit}</p>}
        <div className={`${panel} flex flex-col-reverse gap-2 p-3 sm:flex-row sm:justify-end`}>
          <Button type="button" variant="outline" className={`${outline} min-h-10`} disabled={busy} onClick={back}>Cancel</Button>
          <Button type="submit" className={`${orange} gap-2`} disabled={!canSubmit}>{loading && <Loader2 size={16} className="animate-spin" />}{loading ? 'Submitting...' : correction ? 'Submit Correction' : 'Submit Pre-alert'}</Button>
        </div>
      </form>

      <aside className="grid gap-4 md:grid-cols-2 xl:sticky xl:top-4 xl:col-span-4 xl:grid-cols-1">
        <section className={`${panel} flex flex-col gap-2.5 p-4`}>
          <h2 className="text-[15px] font-semibold text-[#0A1F44]">Before you submit</h2>
          {['Make sure your tracking number is correct.', 'Include a readable purchase invoice.', 'Confirm that you used your assigned USA shipping address.', 'Select your preferred shipping method.'].map(t => <div key={t} className={`flex items-start gap-2 ${muted}`}><Check size={15} className="mt-0.5 shrink-0 text-green-700" />{t}</div>)}
        </section>
        <section className={`${panel} flex flex-col gap-3 p-4`}>
          <h2 className="text-[15px] font-semibold text-[#0A1F44]">What happens next?</h2>
          {['We review your pre-alert.', 'Your package arrives at our USA warehouse.', 'We receive, measure, and update your package information.'].map((t, i) => <div key={t} className={`flex items-start gap-2 ${muted}`}><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FFF0E5] text-xs font-semibold text-[#C2510A]">{i + 1}</span>{t}</div>)}
          <Link href="/customer/support" className="text-xs font-semibold text-[#0A1F44] hover:underline">Need Help?</Link>
        </section>
      </aside>
    </div>

    {discard && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1F44]/40 p-4" onClick={() => setDiscard(false)}>
      <section role="dialog" aria-modal="true" aria-labelledby="discard-title" onClick={e => e.stopPropagation()} className={`${panel} flex w-full max-w-[400px] flex-col gap-3 p-6 shadow-xl`}>
        <h2 id="discard-title" className="text-lg font-semibold text-[#0A1F44]">Discard this pre-alert?</h2>
        <p className={muted}>Your unsaved information will be lost.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button autoFocus type="button" variant="outline" className={outline} onClick={() => setDiscard(false)}>Continue Editing</Button>
          <Button type="button" className="bg-[#BA1A1A] text-white hover:bg-[#93000A]" onClick={() => router.push('/customer/pre-alerts')}>Discard</Button>
        </div>
      </section>
    </div>}
  </main>;
}