"use client";

import { useEffect, useState } from 'react';
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Plane, Ship, Package, Warehouse, SearchX } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { getShipmentDetails } from '@/api/tracking.api';
import type { ShipmentDetails, TrackingStatus } from '@/api/tracking.api';
import PackagePaymentInfo from '@/components/shared/payments/PackagePaymentInfo';

const panel = 'min-w-0 rounded-[10px] border border-[#E2E2E2] bg-white p-5';
const muted = 'text-[#5D5F5F]';
const navy = 'text-[#0A1F44]';
const mono = 'font-mono [font-family:"Red_Hat_Mono",monospace]';
const messages: Record<TrackingStatus, string> = {
  'Received in USA': 'Your package has been received at our USA warehouse.',
  'In Transit': 'Your package is on its way to Jamaica.',
  'Arrived in Jamaica': 'Your package has arrived in Jamaica.',
  'Ready for Pickup': 'Your package is ready for pickup.',
  'Out for Delivery': 'Your package is on its way to you.',
  'Completed': 'Your shipment has been completed.',
};
function StatusBadge({ status }: { status: TrackingStatus }) {
  const color = status === 'In Transit' ? 'bg-[#DBEAFE] text-[#1E3A8A]' : status === 'Completed' ? 'bg-[#DCFCE7] text-[#14532D]' : status === 'Received in USA' ? 'bg-[#EDF0FF] text-[#041A3F]' : 'bg-[#FFEDE6] text-[#A14000]';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${color}`}>{status}</span>;
}
function Progress({ shipment }: { shipment: ShipmentDetails }) {
  const stages = ['Florida, USA', 'In Transit', 'Jamaica', 'Delivered'];
  const icons = [Warehouse, shipment.method === 'Sea Freight' ? Ship : Plane, Warehouse, Package];
  return <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-3 text-xs font-semibold" aria-label={`Shipment stage ${shipment.progress + 1} of 4`}>
    {stages.map((label, i) => { const Icon = icons[i]; return <div key={label} className="flex items-center gap-1">{i > 0 && <ArrowRight size={13} className={muted} />}<span className={`inline-flex items-center gap-1 ${i < shipment.progress || shipment.progress === 3 ? 'text-[#15803D]' : i === shipment.progress ? 'text-[#FF6A00]' : muted}`}>{(i < shipment.progress || shipment.progress === 3) ? <CheckCircle2 size={14} /> : i === shipment.progress ? <Icon size={15} /> : null}{label}</span></div> })}
  </div>;
}
export default function TrackingDetailsPage() {
  const { trackingNumber } = useParams<{ trackingNumber: string }>();
  const key = trackingNumber ?? '';
  const [shipment, setShipment] = useState<ShipmentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [copyLabel, setCopyLabel] = useState('Copy');
  useEffect(() => { let active = true; setLoading(true); setError(false); setShipment(null); setCopyLabel('Copy'); getShipmentDetails(key).then(data => { if (active) setShipment(data) }).catch(() => { if (active) setError(true) }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [key, retry]);
  useEffect(() => { if (copyLabel === 'Copy') return; const timer = window.setTimeout(() => setCopyLabel('Copy'), 1500); return () => window.clearTimeout(timer) }, [copyLabel]);
  const back = <Link href="/customer/tracking" className={`inline-flex self-start items-center gap-1 text-[13px] font-medium hover:text-[#0A1F44] ${muted}`}><ArrowLeft size={18} />Back to All Shipments</Link>;
  if (loading || error || !shipment) return <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 sm:p-6">{back}<section className={`${panel} space-y-3`} aria-busy={loading}>{loading ? <><p className={muted}>Loading shipment information...</p>{[1, 2, 3].map(n => <div key={n} className="h-20 animate-pulse rounded bg-[#F8F8F8]" />)}</> : error ? <><p role="alert">Unable to load shipment information.</p><Button onClick={() => setRetry(n => n + 1)}>Retry</Button></> : <div className="flex flex-col items-center gap-2 py-8 text-center"><SearchX size={28} /><h2 className="text-lg font-semibold">Tracking information unavailable</h2><p className={muted}>No authorized shipment was found.</p></div>}</section></div>;
  const s = shipment;
  const arrival = s.estimatedArrival ?? 'Awaiting update';
  const MethodIcon = s.method === 'Sea Freight' ? Ship : Plane;
  const rows = [['Product', s.product], ['Package ID', s.id], ['Mailbox ID', s.mailboxId], ['Tracking Number', s.trackingNumber], ['Shipping Method', s.method], ['Current Status', s.trackingStatus], ['Origin', s.origin], ['Destination', s.destination], ['Estimated Arrival', arrival]];
  async function copyTracking() { try { await navigator.clipboard.writeText(s.trackingNumber); setCopyLabel('Copied') } catch { setCopyLabel('Copy failed') } }
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 pb-24 sm:p-6 lg:pb-6 [font-family:Montserrat,sans-serif] text-[#1A1C1C]">
    <section className="flex flex-col gap-2">{back}<div className="flex flex-wrap items-center gap-3"><h1 className={`text-2xl font-bold leading-8 tracking-[-0.4px] ${navy}`}>Shipment Tracking</h1><span className={`${mono} rounded border border-[#E2E2E2] bg-white px-2 py-1 text-sm font-medium`}>{s.trackingNumber}</span><StatusBadge status={s.trackingStatus} /></div></section>
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      <section className={`${panel} flex flex-col gap-4 lg:col-span-7`}><div><h2 className={`text-lg font-semibold leading-[26px] ${navy}`}>Tracking history</h2><p className={`mt-0.5 text-[13px] ${muted}`}>Latest operational updates shown first.</p></div>
        <ol className="ml-2 flex flex-col">{s.events.map((event, i) => <li key={`${event.title}-${i}`} className={`relative pl-8 ${i < s.events.length - 1 ? 'border-l border-[#E2E2E2] pb-4' : 'border-l border-transparent'}`}><span className={`absolute -left-2.5 top-0.5 flex size-5 items-center justify-center rounded-full ${i === 0 ? 'bg-[#FF6A00]' : 'bg-[#DCFCE7] text-[#14532D]'}`}>{i === 0 ? <span className="size-2 rounded-full bg-[#0A1F44]" /> : <Check size={13} />}</span><div className="flex flex-wrap items-baseline justify-between gap-1"><h3 className={`text-sm font-semibold ${i === 0 ? navy : ''}`}>{event.title}</h3><span className={`${mono} text-xs tabular-nums ${muted}`}>{event.date ?? 'Time awaiting update'}</span></div><p className={`mt-0.5 text-xs font-semibold ${muted}`}>{event.location}</p><p className={`mt-1 text-[13px] leading-[18px] ${muted}`}>{event.description}</p></li>)}</ol>
      </section>
      <aside className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <section className={`${panel} flex flex-col gap-3`}><div className="flex items-start justify-between gap-2"><div><span className={`block text-xs font-semibold ${muted}`}>Current status</span><h2 className={`mt-0.5 text-lg font-semibold ${navy}`}>{s.trackingStatus}</h2></div><StatusBadge status={s.trackingStatus} /></div><p className={`text-[13px] ${muted}`}>{messages[s.trackingStatus]}</p><Progress shipment={s} /><div className="flex justify-between gap-2 border-t border-[#E2E2E2] pt-2 text-[13px]"><span className={muted}>Estimated Arrival</span><span className="text-right font-medium">{arrival}</span></div></section>
        <section className={`${panel} flex flex-col gap-3 text-[13px]`}><h2 className={`text-[15px] font-semibold ${navy}`}>Package information</h2><dl className="flex flex-col gap-2">{rows.map(([label, value]) => <div key={label} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1"><dt className={muted}>{label}</dt><dd className={`ml-auto flex flex-wrap items-center justify-end gap-1 break-all text-right ${label.endsWith('ID') ? `${mono} font-semibold ${navy}` : label === 'Tracking Number' ? mono : 'font-medium'}`}>{label === 'Shipping Method' && <MethodIcon size={16} className={navy} />}<span>{value}</span>{label === 'Tracking Number' && <Button type="button" variant="outline" onClick={copyTracking} className="h-auto gap-1 rounded border-[#E2E2E2] bg-[#F8F8F8] px-2 py-0.5 text-xs text-[#0A1F44]"><Copy size={14} /><span aria-live="polite">{copyLabel}</span></Button>}</dd></div>)}</dl><div className="flex flex-col gap-2 border-t border-[#E2E2E2] pt-3"><Link href={`/customer/packages/${encodeURIComponent(s.id)}`} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A1F44] px-3 font-medium text-white hover:bg-[#1D2F55]">View Package Details</Link><Link href="/customer/support" className={`text-center text-xs font-semibold hover:text-[#0A1F44] ${muted}`}>Contact Support</Link></div></section>
        <section className={`${panel} flex flex-col gap-3 text-[13px]`}>
          <h2 className={`text-[15px] font-semibold ${navy}`}>
            Payment Information
          </h2>

          <PackagePaymentInfo packageId={s.id} />
        </section>
      </aside>
    </div>
  </div>;
}
