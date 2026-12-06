"use client";

import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/portal-ui/table";
import type { Customer } from "@/types/customer";
import type { RegisteredCustomer } from "@/types/auth";
import type { AdminPreAlert } from "@/types/adminPreAlert";
import type { AdminPackage } from "@/types/adminPackage";
import type { Invoice, InvoicePaymentSummary } from "@/types/invoice";
import type { PaymentTransaction } from "@/types/payment";
import { formatMoney } from "@/lib/paymentUtils";
import type { ReactNode } from "react";

export interface CustomerDetailData {
  registration?: RegisteredCustomer;
  prealerts: AdminPreAlert[];
  packages: AdminPackage[];
  invoices: Invoice[];
  payments: PaymentTransaction[];
  balances: Record<string, InvoicePaymentSummary>;
}
interface Props {
  customer: Customer; tab: string; setTab: (v:string)=>void;
  setModal: (v:string)=>void; copyMailbox:()=>void; downloadMailbox:()=>void;
  data?: CustomerDetailData;
}
function Records({headers,rows}:{headers:string[];rows:ReactNode[][]}) {
  return <div className="p-4 min-w-0 overflow-x-auto"><Table className="min-w-max text-[13px]"><TableHeader><TableRow className="bg-[#F8F8F8]">{headers.map(h=><TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.length ? rows.map((row,i)=><TableRow key={i}>{row.map((cell,j)=><TableCell key={j}>{cell}</TableCell>)}</TableRow>) : <TableRow><TableCell colSpan={headers.length} className="py-8 text-center text-gray-500">No records available.</TableCell></TableRow>}</TableBody></Table></div>;
}
function Panel({title,children,action}:{title:string;children:ReactNode;action?:()=>void}) {
  return <div className="rounded-md border border-[#E2E2E2] p-4 space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-[14px] text-[#0A1F44]">{title}</h2>{action&&<Button variant="ghost" onClick={action} className="text-xs">View All</Button>}</div>{children}</div>;
}
export default function CustomerDetailTabs({customer,tab,setTab,setModal,copyMailbox,downloadMailbox,data}:Props){
 const {registration,prealerts=[],packages=[],invoices=[],payments=[],balances={}}=data||{};
 const posted=invoices.filter(i=>i.status==='POSTED');
 const outstanding=posted.reduce((sum,i)=>sum+(balances[i.id]?.outstandingAmount??i.total),0);
 const documents=[...(registration?.documents||[]).map(d=>[d.fileName,d.type,customer.id,'See private attachment under Staff Tools']),...prealerts.filter(a=>a.invoice).map(a=>[a.invoice,'Retailer Invoice',a.id,'Recorded'])];
 const activity=[...(registration?[{date:registration.registeredAt,label:'Account registered',id:customer.id}]:[]),...prealerts.map(a=>({date:a.date,label:'Pre-alert: '+a.status,id:a.id})),...packages.map(p=>({date:p.receivedAt,label:'Package received',id:p.id})),...posted.map(i=>({date:i.postedAt||i.createdAt,label:'Invoice posted',id:i.id})),...payments.map(p=>({date:p.createdAt,label:'Payment: '+p.status,id:p.id}))].sort((a,b)=>b.date.localeCompare(a.date));
 return <>
 {tab==='overview'&&<div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 text-[13px]"><div className="xl:col-span-8 space-y-4">
 <Panel title="Recent Packages" action={()=>setTab('packages')}>{packages.length?packages.slice(-3).reverse().map(p=><div key={p.id} className="border-b pb-2 flex flex-wrap justify-between gap-2"><span><strong>{p.item}</strong><br/>{p.id} · {p.method} · {p.weight} LB</span><span>{p.status}</span></div>):<p>No packages received.</p>}</Panel>
 <div className="grid md:grid-cols-2 gap-3"><Panel title="Outstanding Invoices" action={()=>setTab('invoices')}><strong>{formatMoney(outstanding,'JMD')}</strong></Panel><Panel title="Recent Payments" action={()=>setTab('payments')}>{payments.length?payments.slice(0,3).map(p=><p key={p.id}>{formatMoney(p.amount,p.currency)} · {p.status}</p>):<p>No payments recorded.</p>}</Panel></div>
 <Panel title="Recent Pickup & Delivery Activity">{packages.filter(p=>p.handover).slice(0,5).map(p=><p key={p.id}>{p.item} · {p.handover?.method} · {p.handover?.recipient}</p>)}{!packages.some(p=>p.handover)&&<p>No signed handovers.</p>}</Panel></div>
 <div className="xl:col-span-4 space-y-3"><Panel title="Account Information"><p>Email: {customer.email}</p><p>Phone: {customer.phone}</p><p>Parish: {registration?.parish||'Not recorded'}</p><p>Branch: {registration?.branch||'Not recorded'}</p></Panel><Panel title="Smart Mailbox Summary" action={()=>setTab('mailbox')}><p>{customer.mailbox}</p><p>Florida Hub · Miami, FL</p></Panel></div></div>}
{tab==="mailbox" && <div className="min-w-0 overflow-x-auto"><div className='p-4 flex flex-col gap-4'>
<div className='max-w-2xl border border-[#E2E2E2] rounded-md p-6 bg-[#FFFFFF] shadow-sm flex flex-col gap-3'>
<div className='flex items-center justify-between border-b border-[#E2E2E2] pb-3'>
<div className='flex items-center gap-2'>
<div className='w-8 h-8 rounded bg-[#0A1F44] text-[#FFFFFF] flex items-center justify-center font-semibold text-[12px]'>SL</div>
<div>
<h2 className='font-semibold text-[15px] text-[#0A1F44]'>Surreil Logistics Smart Mailbox</h2>
<span className='font-mono text-[12px] text-[#FF6A00]'>{customer.mailbox} · {customer.status}</span>
</div>
</div>
<span className='px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] font-semibold text-[12px]'>Assigned {customer.registered}</span>
</div>
<div className='grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]'>
<div><span className='text-[#5D5F5F]'>Recipient Name:</span><p className='font-semibold text-[#1A1C1C]'>{customer.name} / {customer.mailbox}</p></div>
<div><span className='text-[#5D5F5F]'>Address Line 2:</span><p className='font-mono text-[#0A1F44]'>Mailbox {customer.mailbox}</p></div>
<div><span className='text-[#5D5F5F]'>Country:</span><p className='text-[#1A1C1C]'>United States</p></div>
</div>
<div className='flex flex-wrap gap-2 pt-2 border-t border-[#E2E2E2]'>
<Button className='px-3 py-2 rounded bg-[#0A1F44] text-[#FFFFFF] font-semibold text-[12px]' type="button" variant="ghost" onClick={copyMailbox}>Copy Mailbox ID</Button>
<Button className='px-3 py-2 rounded border border-[#E2E2E2] bg-[#FFFFFF] text-[#1A1C1C] font-semibold text-[12px]' type="button" variant="ghost" onClick={()=>setModal("qr")}>View Mailbox QR Code</Button>
<Button className='px-3 py-2 rounded border border-[#E2E2E2] bg-[#FFFFFF] text-[#1A1C1C] font-semibold text-[12px]' type="button" variant="ghost" onClick={downloadMailbox}>Download Mailbox ID</Button>
</div>
</div>
</div></div>}

 {tab==='prealerts'&&<Records headers={['Pre-alert ID','Retailer','Tracking','Item','Declared','Status']} rows={prealerts.map(a=>[a.id,a.retailer,a.tracking,a.item,a.value,a.status])}/>}
 {tab==='packages'&&<Records headers={['Package ID','Tracking ID','Item','Method','Weight','Invoice','Status']} rows={packages.map(p=>[p.id,p.trackingId,p.item,p.method,`${p.weight} LB`,p.invoice,p.status])}/>}
 {tab==='invoices'&&<Records headers={['Invoice ID','Packages','Total','Verified Paid','Outstanding','Status']} rows={invoices.map(i=>[i.id,i.packages.length,formatMoney(i.total,'JMD'),balances[i.id]?formatMoney(balances[i.id].paidAmount,'JMD'):'—',balances[i.id]?formatMoney(balances[i.id].outstandingAmount,'JMD'):'—',i.status==='POSTED'?(balances[i.id]?.status||i.status):i.status])}/>}
 {tab==='payments'&&<Records headers={['Payment ID','Invoice','Amount','Status','Reference']} rows={payments.map(p=>[p.id,p.invoiceId||'Advance',formatMoney(p.amount,p.currency),p.status,p.reference])}/>}
 {(tab==='pickups'||tab==='deliveries')&&<Records headers={['Tracking','Parcel','Status','Recipient','Handover time']} rows={packages.filter(p=>tab==='pickups' ? p.status==='Ready for Pickup'||p.handover?.method==='pickup' : p.status==='Out for Delivery'||p.handover?.method==='delivery').map(p=>[p.trackingId,p.item,p.status,p.handover?.recipient||'Awaiting handover',p.handover?new Date(p.handover.signedAt).toLocaleString():'—'])}/>}
 {tab==='addresses'&&<div className="p-4"><Panel title="Registered Address"><p>{customer.name}</p><p>{registration?[registration.addressLine1,registration.addressLine2,registration.parish,'Jamaica'].filter(Boolean).join(', '):'No registered address available.'}</p></Panel></div>}
 {tab==='documents'&&<Records headers={['Document Name','Type','Record','Status']} rows={documents}/>}
 {tab==='activity'&&<Records headers={['Date','Activity','Record']} rows={activity.map(a=>[a.date,a.label,a.id])}/>}
 </>;
}
