"use client";

import AdminLink from "@/components/shared/AdminLink";
import { useState, type ReactNode } from 'react';
import { CheckCircle2, Copy, Download, Eye, ExternalLink, FileText, Info } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/portal-ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/portal-ui/dialog';
import { Button } from '@/components/portal-ui/button';
import { Badge } from '@/components/portal-ui/badge';
import { Checkbox } from '@/components/portal-ui/checkbox';
import { Textarea } from '@/components/portal-ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/portal-ui/select';
import { downloadPreAlertInvoice, reviewAdminPreAlert } from '@/api/adminPreAlerts.api';
import type { AdminPreAlert } from '@/types/adminPreAlert';

const navy = 'bg-[#0A1F44] text-white hover:bg-[#1D2F55]';
const orange = 'bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]';
const panel = 'rounded-lg border border-[#E2E2E2] p-4';
const heading = 'text-sm font-semibold text-[#0A1F44]';
const checks = ['Customer and Mailbox ID verified', 'Tracking information reviewed', 'Retailer invoice reviewed'];
const reasons = ['Missing invoice', 'Incorrect tracking number', 'Incomplete item description', 'Incorrect declared value'];
const statusColors = { 'Pending Review': 'bg-[#FEF3C7] text-[#78350F]', Accepted: 'bg-[#DBEAFE] text-[#1E3A8A]', 'Correction Required': 'bg-[#FFDAD6] text-[#410002]', Received: 'bg-[#DCFCE7] text-[#14532D]' };

function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return <div className={`min-w-0 ${wide ? 'col-span-2' : ''}`}><dt className="text-xs font-semibold text-[#5D5F5F]">{label}</dt><dd className="mt-1 break-words text-[13px]">{children ?? 'Not provided'}</dd></div>;
}

interface Props {
  row: AdminPreAlert;
  onClose: () => void;
  onUpdated: (rows: AdminPreAlert[], message: string) => void;
}

export default function PreAlertDetailsDrawer({ row, onClose, onUpdated }: Props) {
  const [checked, setChecked] = useState(row.review?.checklist ?? [false, false, false]);
  const [notes, setNotes] = useState(row.review?.staffNotes ?? '');
  const [modal, setModal] = useState<'accept' | 'correction' | 'invoice' | null>(null);
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const pending = row.status === 'Pending Review';
  const date = new Date(`${row.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  async function download() {
    setNotice('Downloading invoice...');
    try {
      await downloadPreAlertInvoice(row);
      setNotice('Invoice download started.');
    } catch (failure) {
      setNotice(failure instanceof Error ? failure.message : 'Unable to download invoice.');
    }
  }
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice(`Copied ${value}`); }
    catch { setNotice('Clipboard unavailable. Select and copy the text manually.'); }
  };
  const copyValue = (value: string) => <span className="flex flex-wrap items-center gap-1 font-mono text-xs text-[#0A1F44]">{value}<Button variant="ghost" size="icon" className="size-6" aria-label={`Copy ${value}`} onClick={() => void copy(value)}><Copy size={14}/></Button></span>;
  async function submit() {
    if (busy || !pending || (modal !== 'accept' && modal !== 'correction')) return;
    const accepted = modal === 'accept';
    if (accepted && !checked.every(Boolean)) return;
    if (!accepted && !message.trim()) return;
    setBusy(true); setError('');
    try {
      const rows = await reviewAdminPreAlert(row.id, accepted ? 'Accepted' : 'Correction Required', accepted ? '' : message, { staffNotes: notes, checklist: checked, correctionReason: accepted ? undefined : reason });
      onUpdated(rows, accepted ? `${row.id} accepted — Awaiting Arrival.` : `Correction request saved for ${row.id}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save review.'); }
    finally { setBusy(false); }
  }
  function open(kind: typeof modal) { setError(''); setModal(kind); }
  return (
    <Sheet open onOpenChange={v => { if (!v && !busy && !modal) onClose(); }}>
      <SheetContent side="right" className="flex h-dvh w-full max-w-none flex-col gap-0 overflow-hidden border-l border-[#E2E2E2] bg-white p-0 text-[#1A1C1C] sm:!max-w-[700px] [&>button]:top-4 [&>button]:right-4">
        <header className="shrink-0 border-b px-4 py-4 pr-12 sm:px-6 sm:pr-16">
          <div className="flex flex-wrap items-center gap-2"><SheetTitle className="text-lg font-semibold text-[#0A1F44]">Pre-alert Details</SheetTitle><span className="rounded bg-[#EDF0FF] px-2 py-1 font-mono text-xs text-[#0A1F44]">{row.id}</span><Badge className={`rounded-full border-0 ${statusColors[row.status]}`}>{row.status}</Badge></div>
          <SheetDescription className="mt-1 text-[13px]">Submitted {date}{row.submittedTime ? ` · ${row.submittedTime}` : ''}</SheetDescription>
        </header>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          <section className={`${panel} bg-[#F8F8F8]`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className={heading}>Customer Information</h2>{row.customerId ? <AdminLink className="flex items-center gap-1 text-xs font-medium text-[#0A1F44] hover:underline" href={`/admin/customers/${encodeURIComponent(row.customerId)}`}>View Customer Profile <ExternalLink size={14}/></AdminLink> : <span className="text-xs text-gray-500">Profile link unavailable</span>}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3"><Field label="Customer Name">{row.customer}</Field><Field label="Account Type">{row.account}</Field><Field label="Mailbox ID">{copyValue(row.mailbox)}</Field><Field label="Email" wide>{row.email}</Field><Field label="Destination">{row.destination ?? 'Jamaica'}</Field></dl>
          </section>
          <section className={panel}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className={heading}>Package Information</h2><Badge className="gap-1 rounded bg-[#DBEAFE] text-[#1E3A8A]"><Info size={14}/>Customer-Declared</Badge></div>
            <p className="mb-3 border-b pb-3 text-[13px] text-[#5D5F5F]">Values below were submitted by the customer. Actual warehouse weight and dimensions will be recorded only when the physical parcel arrives.</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3"><Field label="Retailer">{row.retailer}</Field><Field label="Carrier">{row.carrier}</Field><Field label="Retailer Tracking Number">{copyValue(row.tracking)}</Field><Field label="Item Description" wide>{row.item}</Field><Field label="Quantity">{row.quantity}</Field><Field label="Declared Value">{row.value}</Field><Field label="Estimated Weight">{row.estimatedWeight}</Field><Field label="Preferred Shipping Method">{row.shippingMethod}</Field><div className="col-span-full border-t pt-2"><Field label="Customer Notes">{row.customerNotes}</Field></div></dl>
          </section>
          <section className={panel}>
            <h2 className={`${heading} mb-3`}>Uploaded Retailer Invoice</h2>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border bg-[#F8F8F8] p-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded bg-[#FFDAD6] text-[#410002]"><FileText size={20}/></span><div className="min-w-0"><p className="break-all text-[13px] font-medium">{row.invoice || 'No invoice'}</p><p className="text-xs text-[#5D5F5F]">{row.invoiceSize ?? 'Attachment'} · {date}</p></div></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => open('invoice')}><Eye size={16}/>Preview</Button>{row.invoiceUrl ? <Button variant="outline" size="sm" onClick={download}><Download size={16}/>Download</Button> : <Button variant="outline" size="sm" disabled><Download size={16}/>Download</Button>}</div></div>
            <div className="mt-3 flex items-center gap-3 rounded border bg-[#F8F8F8] p-3"><div className="flex h-16 w-14 shrink-0 flex-col justify-between rounded border bg-white p-1.5" aria-hidden="true">{['w-full bg-[#0A1F44]','w-3/4 bg-gray-300','w-full bg-gray-200','w-2/3 bg-gray-200','w-1/2 self-end bg-[#FF6A00]'].map(c=><span key={c} className={`h-1 rounded ${c}`}/>)}</div><div className="space-y-1 text-xs text-[#5D5F5F]"><p className="font-semibold text-[#0A1F44]">{row.retailer} {row.orderNumber ?? 'Invoice summary'}</p><p>{row.item} · Declared value: {row.value}</p><p>Mailbox: {row.mailbox}</p>{!row.invoiceUrl && <p>Original file unavailable.</p>}</div></div>
          </section>
          <section className={panel}><h2 className={`${heading} mb-3`}>Review Checklist</h2><div className="space-y-3">{checks.map((label,i)=><label key={label} className="flex items-center gap-3 text-[13px]"><Checkbox checked={!!checked[i]} disabled={!pending || busy} onCheckedChange={v=>setChecked(prev=>prev.map((x,j)=>j===i?v===true:x))}/>{label}</label>)}</div></section>
          <section className={panel}><div className="flex justify-between gap-2"><label htmlFor="staff-notes" className={heading}>Internal Staff Notes</label><span className="text-xs text-[#5D5F5F]">Optional</span></div><p className="my-2 text-[13px] text-[#5D5F5F]">Internal notes are not visible to customers.</p><Textarea id="staff-notes" rows={2} disabled={!pending || busy} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add warehouse inspection or verification notes for staff..." className="bg-[#F8F8F8] text-[13px]"/>{row.correctionNote && <p className="mt-3 text-sm">Correction: {row.correctionNote}</p>}</section>
          {notice && <p role="status" className="text-xs text-[#0A1F44]">{notice}</p>}
        </div>
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t bg-white px-4 py-3 sm:px-6"><Button variant="outline" disabled={busy} onClick={onClose}>Close</Button>{pending && <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy} onClick={()=>open('correction')}>Request Correction</Button><Button className={orange} disabled={busy || !checked.every(Boolean)} onClick={()=>open('accept')}><CheckCircle2 size={18}/>Accept Pre-alert</Button></div>}</footer>
        <Dialog open={!!modal} onOpenChange={v=>{if(!v&&!busy)setModal(null);}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md"><DialogHeader><DialogTitle className="text-[#0A1F44]">{modal==='accept'?`Accept Pre-alert ${row.id}?`:modal==='correction'?'Request Correction':'Retailer Invoice'}</DialogTitle><DialogDescription>{row.id} · {row.customer}</DialogDescription></DialogHeader>
          {modal==='accept' && <div className="space-y-2 text-sm"><p>Accepting this declaration will mark it as <strong>Accepted / Awaiting Arrival</strong> for Upcoming Parcels.</p><p className="text-gray-500">This does not mark the physical package as received.</p></div>}
          {modal==='correction' && <div className="space-y-3"><label className="block text-xs font-semibold">Correction Reason</label><Select value={reason} onValueChange={setReason}><SelectTrigger aria-label="Correction reason" className="w-full"><SelectValue/></SelectTrigger><SelectContent>{reasons.map(r=><SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select><label htmlFor="correction-message" className="block text-xs font-semibold">Message to Customer</label><Textarea id="correction-message" rows={3} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Explain what needs to be updated so the customer can resubmit..."/></div>}
          {modal==='invoice' && (row.invoiceUrl ? <Button variant="outline" onClick={download}>Download original invoice</Button> : <p className="text-sm text-gray-500">Invoice file unavailable.</p>)}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <DialogFooter><Button variant="outline" disabled={busy} onClick={()=>setModal(null)}>{modal==='invoice'?'Close':'Cancel'}</Button>{modal!=='invoice' && <Button className={modal==='accept'?orange:navy} disabled={busy || (modal==='correction'&&!message.trim())} onClick={()=>void submit()}>{busy?'Saving...':modal==='accept'?'Confirm Acceptance':'Send Correction Request'}</Button>}</DialogFooter>
        </DialogContent></Dialog>
      </SheetContent>
    </Sheet>
  );
}
