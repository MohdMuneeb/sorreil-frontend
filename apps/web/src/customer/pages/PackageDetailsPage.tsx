"use client";

import { useEffect, useState, type ReactNode } from 'react';
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Package, Scale, Ruler, FileText, Link2, Plane, Ship, Check, MapPin } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { downloadCustomerPackageDocument, getCustomerPackage } from '@/api/packages.api';
import PackagePaymentInfo from '@/components/shared/payments/PackagePaymentInfo';

type Detail = NonNullable<Awaited<ReturnType<typeof getCustomerPackage>>>;
const panel = 'min-w-0 rounded-xl border border-[#E2E2E2] bg-white p-4 shadow-sm sm:p-5';
const muted = 'text-[#5D5F5F]';
const heading = 'text-[15px] font-semibold text-[#0A1F44]';
const link = 'text-xs font-semibold text-[#0A1F44] hover:underline';
const outline = 'inline-flex min-h-9 items-center justify-center rounded-lg border border-[#E2E2E2] bg-white px-3 text-xs font-semibold text-[#0A1F44] hover:bg-[#F8F8F8]';
const money = (n?: number) => n === undefined ? 'Not available' : `USD ${n.toFixed(2)}`;
const steps = ['Received at USA Warehouse', 'Preparing for Shipment', 'In Transit to Jamaica', 'Arrived in Jamaica', 'Processing & Clearance', 'Ready for Pickup or Delivery', 'Collected or Delivered'];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-0.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
    <dt className={`shrink-0 text-xs ${muted}`}>{label}</dt>
    <dd className="min-w-0 break-all font-medium sm:text-right">{children ?? 'Not available'}</dd>
  </div>;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <div className="min-w-0">
    <h3 className="rounded-md bg-[#F5F7FB] px-3 py-1.5 text-xs font-semibold text-[#0A1F44]">{title}</h3>
    <dl className="divide-y divide-[#F0F0F0] px-1">{children}</dl>
  </div>;
}

function DetailContent({ p }: { p: Detail }) {
  const [downloadError, setDownloadError] = useState("");

  async function download(url: string, name: string) {
    setDownloadError("");
    try {
      await downloadCustomerPackageDocument(url, name);
    } catch (failure) {
      setDownloadError(failure instanceof Error ? failure.message : "Unable to download document.");
    }
  }

  const tracking = `/customer/tracking?id=${encodeURIComponent(p.trackingNumber)}`;
  const current = ({ usa: 0, transit: 2, jamaica: 3, ready: 5, delivery: 5, completed: 6 } as const)[p.stage];
  const location = ({ usa: 'Florida Warehouse, USA', transit: 'In Transit to Jamaica', jamaica: 'Jamaica', ready: 'Jamaica', delivery: 'Jamaica', completed: 'Collected or Delivered' } as const)[p.stage];
  const MethodIcon = p.method === 'Air Freight' ? Plane : Ship;
  const badge = p.actionRequired ? 'bg-[#FEF3C7] text-[#78350F]' : p.stage === 'completed' ? 'bg-[#DCFCE7] text-[#14532D]' : p.stage === 'transit' ? 'bg-[#DBEAFE] text-[#1E3A8A]' : 'bg-[#EDF0FF] text-[#0A1F44]';
  const next = p.actionRequired ? 'Review your final invoice to continue.' : p.stage === 'transit' ? 'Your package is on its way to Jamaica.' : p.stage === 'usa' ? 'Your package is at our USA warehouse.' : p.stage === 'completed' ? 'Your package journey is complete.' : 'Check tracking for the latest update.';
  const measurements = [
    { label: 'Actual Weight', value: `${p.weight.toFixed(2)} LB / ${(p.weight * 0.45359237).toFixed(2)} KG`, Icon: Scale },
    { label: 'Dimensions (L × W × H)', value: p.dimensions ?? 'Not available', Icon: Ruler },
  ];

  return <>
    <Link href="/customer/packages" className={`inline-flex items-center gap-1 self-start ${link}`}><ArrowLeft size={15} />Back to My Packages</Link>

    {/* Summary */}
    <header className={`${panel} flex flex-col gap-4`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>Package Details</p>
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#EDF0FF] text-[#0A1F44]"><Package size={22} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-words text-xl font-bold text-[#0A1F44]">{p.product}</h1>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge}`}>{p.status}</span>
          </div>
          <p className={muted}>{p.retailer}{p.quantity !== undefined ? ` · Quantity: ${p.quantity}` : ''}</p>
          <p className={`break-all font-mono text-[11px] ${muted}`}>{p.id}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Current Location', value: location, Icon: MapPin },
          { label: 'Confirmed Method', value: p.method, Icon: MethodIcon },
          { label: 'Received Date', value: p.receivedDate ?? 'Not available', Icon: Package },
        ].map(({ label, value, Icon }) => <div key={label} className="flex items-center gap-3 rounded-lg bg-[#F5F7FB] p-3">
          <Icon size={18} className="shrink-0 text-[#FF6A00]" />
          <div className="min-w-0">
            <p className={`text-xs ${muted}`}>{label}</p>
            <p className="font-semibold text-[#0A1F44]">{value}</p>
          </div>
        </div>)}
      </div>

      <div className={`flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${p.actionRequired ? 'border-[#FCD34D] bg-[#FFFBEB]' : 'border-[#FFD9BF] bg-[#FFF7F1]'}`}>
        <div>
          <h2 className="font-semibold text-[#0A1F44]">What happens next?</h2>
          <p className={muted}>{next}</p>
        </div>
        <Link className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-[#FF6A00] px-5 font-semibold text-[#0A1F44] hover:bg-[#E05E00]" href={p.actionRequired && p.invoiceId ? `/customer/invoices/${p.invoiceId}` : tracking}>{p.actionRequired ? 'View Invoice' : 'Track Package'}</Link>
      </div>
    </header>

    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
        {/* Journey */}
        <section className={panel}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={heading}>Package journey</h2>
            <Link className={link} href={tracking}>View Full Tracking History</Link>
          </div>
          <ol>
            {steps.map((step, i) => {
              const done = i < current || p.stage === 'completed';
              const active = !done && i === current;
              return <li key={step} aria-current={active ? 'step' : undefined} className="relative flex gap-3 pb-4 last:pb-0">
                {i < steps.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[11px] top-6 w-0.5 ${done ? 'bg-[#15803D]' : 'bg-[#E2E2E2]'}`} />}
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full ${done ? 'bg-[#15803D] text-white' : active ? 'bg-[#FF6A00] ring-4 ring-[#FFEDE6]' : 'border-2 border-[#E2E2E2] bg-white'}`}>
                  {done ? <Check size={14} /> : active ? <span className="size-2 rounded-full bg-white" /> : null}
                </span>
                <div className="pt-0.5">
                  <p className={done || active ? 'font-semibold text-[#0A1F44]' : muted}>{step}</p>
                  {i === 0 && p.receivedDate && <p className={`font-mono text-xs ${muted}`}>{p.receivedDate}</p>}
                </div>
              </li>;
            })}
          </ol>
        </section>

        {/* Details */}
        <section className={`${panel} flex flex-col gap-3`}>
          <h2 className={heading}>Package information</h2>
          <Group title="Tracking numbers">
            <Field label="Surreil Tracking Number"><span className="font-mono">{p.trackingNumber}</span></Field>
            <Field label="Retailer Tracking Number">{p.retailerTracking}</Field>
            <Field label="Package ID"><span className="font-mono">{p.id}</span></Field>
            <Field label="Pre-alert ID">{p.preAlertId}</Field>
          </Group>
          <Group title="Order and customer">
            <Field label="Customer & Mailbox ID">{p.customerName} · <strong className="font-mono text-[#0A1F44]">{p.mailboxId}</strong></Field>
            <Field label="Purchase Value">{money(p.purchaseValue)}</Field>
            <Field label="Origin">{p.origin}</Field>
            <Field label="Destination">{p.destination}</Field>
          </Group>
        </section>
      </div>

      <aside className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        {/* Charges */}
        <section className={`${panel} flex flex-col gap-2`}>
          <h2 className={heading}>{p.chargeType === 'Estimated' ? 'Estimated shipping charges' : p.chargeType === 'Paid' ? 'Paid shipping charges' : 'Final invoice charges'}</h2>
          <p className="text-2xl font-bold text-[#0A1F44]">{money(p.charges)}</p>
          <p className={muted}>{p.chargeType === 'Estimated' ? 'This is an estimate, not your final payable invoice.' : p.chargeType === 'Paid' ? 'Payment completed.' : 'Your final invoice is available.'}</p>
          {p.chargeType === 'Estimated' ? <Link className={`${outline} mt-1`} href={`/customer/packages/${p.id}/estimate`}>View Shipping Estimate</Link> : p.invoiceId ? <Link className={`${outline} mt-1`} href={`/customer/invoices/${p.invoiceId}`}>View Invoice</Link> : null}
        </section>

        {/* Payment */}
        <section className={`${panel} flex flex-col gap-3`}>
          <h2 className={heading}>Payment Information</h2>
          <PackagePaymentInfo packageId={p.id} />
        </section>

        {/* Measurements */}
        <section className={`${panel} flex flex-col gap-3`}>
          <div>
            <h2 className={heading}>Package measurements</h2>
            <p className={`text-xs ${muted}`}>Measurements recorded by our USA warehouse team.</p>
          </div>
          {measurements.map(({ label, value, Icon }) => <div key={label} className="flex items-center gap-3 rounded-lg bg-[#F8F8F8] p-3">
            <Icon size={18} className="shrink-0 text-[#0A1F44]" />
            <div className="min-w-0">
              <span className={`block text-xs ${muted}`}>{label}</span>
              <strong className="font-mono text-[#0A1F44]">{value}</strong>
            </div>
          </div>)}
        </section>

        {/* Documents */}
        <section className={`${panel} flex flex-col gap-3`}>
          <h2 className={heading}>Documents</h2>
          {downloadError && <p role="alert">{downloadError}</p>}
          {!p.documents?.length ? <p className={muted}>No documents available.</p> : p.documents.map(doc => <div key={doc.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E2E2] p-3">
            <div className="flex min-w-0 items-center gap-2">
              <FileText size={20} className="shrink-0 text-[#FF6A00]" />
              <div className="min-w-0">
                <p className="break-all font-mono font-medium text-[#0A1F44]">{doc.name}</p>
                <p className={`text-xs ${muted}`}>Retailer purchase invoice</p>
              </div>
            </div>
            <div className="flex gap-2">
              {doc.url ? <button type="button" className={outline} onClick={() => { if (doc.url) void download(doc.url, doc.name); }}>Download</button> : <Button size="sm" variant="outline" disabled>Download</Button>}
            </div>
            {!doc.url && <p className={`w-full text-xs ${muted}`}>Document file unavailable.</p>}
          </div>)}
          {p.preAlertId && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E2E2] pt-3">
            <span className="flex items-center gap-2"><Link2 size={16} className="text-[#0A1F44]" />Original Pre-alert: <strong className="font-mono text-[#0A1F44]">{p.preAlertId}</strong></span>
            <Link className={link} href={`/customer/pre-alerts/${p.preAlertId}`}>View Pre-alert</Link>
          </div>}
        </section>
      </aside>
    </div>
  </>;
}

export default function PackageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<{ id: string; data: Detail | null; error: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => { let active = true; setResult(null); if (id) getCustomerPackage(id).then(data => { if (active) setResult({ id, data, error: false }) }).catch(() => { if (active) setResult({ id, data: null, error: true }) }); return () => { active = false } }, [id, retry]);

  return <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-4 p-4 pb-24 text-[13px] leading-5 text-[#1A1C1C] sm:p-5 lg:pb-6">
    {!id ? <Link href="/customer/packages">Back to My Packages</Link>
      : !result || result.id !== id ? <div role="status" className={panel}>Loading package details…</div>
        : result.error ? <div role="alert" className={panel}>Unable to load package. <Button onClick={() => setRetry(n => n + 1)}>Retry</Button></div>
          : !result.data ? <div className={panel}>Package not found. <Link className={link} href="/customer/packages">Back to My Packages</Link></div>
            : <DetailContent p={result.data} />}
  </main>;
}