"use client";

import { QRCodeSVG } from "qrcode.react";
import {useEffect,useState} from 'react';
import Link from "@/components/shared/AdminLink";
import { useParams } from "next/navigation";
import {ArrowLeft,ChevronDown} from 'lucide-react';
import {Button} from '@/components/portal-ui/button';
import {Badge} from '@/components/portal-ui/badge';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/portal-ui/dialog';
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem} from '@/components/portal-ui/dropdown-menu';
import {Tabs,TabsList,TabsTrigger} from '@/components/portal-ui/tabs';
import {listCustomers,getRegisteredCustomer,updateCustomerStatus} from '@/api/customers.api';
import type {Customer} from '@/types/customer';
import CustomerStaffTools from "@/admin/components/CustomerStaffTools";
import CustomerDetailSummary from '@/admin/components/CustomerDetailSummary';
import CustomerDetailTabs, {type CustomerDetailData} from '@/admin/components/CustomerDetailTabs';
import {AUTH_EVENT} from '@/api/auth.api';
import {listAdminPreAlerts} from '@/api/adminPreAlerts.api';
import {listAdminPackages} from '@/api/adminPackages.api';
import {listInvoices,getInvoicePaymentSummary,INVOICE_EVENT} from '@/api/invoices.api';
import {listAdminPayments,PAYMENT_EVENT} from '@/api/payments.api';
const emptyData: CustomerDetailData = {prealerts:[],packages:[],invoices:[],payments:[],balances:{}};
const tabs=[['overview','Overview',0],['mailbox','Smart Mailbox',0],['prealerts','Pre-alerts',1],['packages','Packages',2],['invoices','Invoices',1],['payments','Payments',2],['pickups','Pickups',0],['deliveries','Deliveries',1],['addresses','Addresses',2],['documents','Documents',2],['activity','Activity Log',0],['staff','Staff Tools',0]] as const;
export default function AdminCustomerDetailsPage(){
 const {customerId}=useParams(); const [customer,setCustomer]=useState<Customer>(); const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [tab,setTab]=useState('overview'); const [modal,setModal]=useState(''); const [message,setMessage]=useState(''); const [savingStatus, setSavingStatus] = useState(false);
 const [data,setData]=useState<CustomerDetailData>(emptyData);
 useEffect(()=>{
  let active=true; let request=0;
  setLoading(true);setCustomer(undefined);setData(emptyData);setError('');setTab('overview');setModal('');setMessage('');
  async function refresh(){
   const version=++request;
   try {
    const [rows,alerts,packages,payments]=await Promise.all([listCustomers(),listAdminPreAlerts(),listAdminPackages(),listAdminPayments()]);
    const selected=rows.find(c=>c.id===customerId);
    if(!active||version!==request)return;
    if(!selected){setCustomer(undefined);setData(emptyData);return;}
    const registration=await getRegisteredCustomer(selected.id);
    const invoices=(await listInvoices()).filter(i=>i.customerId===selected.id);
    const balances=Object.fromEntries(await Promise.all(invoices.filter(i=>i.status==='POSTED').map(async i=>[i.id,await getInvoicePaymentSummary(i)] as const)));
    if(!active||version!==request)return;
    setCustomer(selected);setError('');
    setData({registration,prealerts:alerts.filter(a=>a.customerId?a.customerId===selected.id:a.mailbox===selected.mailbox),packages:packages.filter(p=>p.mailbox===selected.mailbox),invoices,payments:payments.filter(p=>p.customerId===selected.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)),balances});
   }catch{if(active&&version===request){setError('Unable to load customer records.');setCustomer(undefined);setData(emptyData);}}
   finally{if(active&&version===request)setLoading(false);}
  }
  void refresh();
  const events=['storage','focus',AUTH_EVENT,INVOICE_EVENT,PAYMENT_EVENT];
  events.forEach(e=>window.addEventListener(e,refresh));
  return()=>{active=false;events.forEach(e=>window.removeEventListener(e,refresh));};
 },[customerId]);
 if(loading)return <div className="p-6">Loading customer…</div>;
 if(!customer)return <div className="p-6 space-y-4"><p>{error||'Customer not found.'}</p><Link href="/admin/customers">Back to Customers</Link></div>;
 const posted=data.invoices.filter(i=>i.status==='POSTED');
 const successful=data.payments.filter(p=>p.status==='SUCCESSFUL');
 const completed=data.packages.filter(p=>p.status==='Completed').length;
 const summary={totalPackages:data.packages.length,activePackages:data.packages.length-completed,completedPackages:completed,totalInvoiced:posted.reduce((n,i)=>n+i.total,0),verifiedPayments:successful.filter(p=>p.currency==='JMD').reduce((n,p)=>n+p.amount,0),outstanding:posted.reduce((n,i)=>n+(data.balances[i.id]?.outstandingAmount??i.total),0),advancePaymentsUSD:successful.filter(p=>p.currency==='USD'&&p.purpose==='ADVANCE').reduce((n,p)=>n+p.amount,0)};
 const counts:Record<string,number>={prealerts:data.prealerts.length,packages:data.packages.length,invoices:data.invoices.length,payments:data.payments.length,pickups:0,deliveries:0,addresses:data.registration?1:0,documents:(data.registration?.documents?.length??0)+data.prealerts.filter(a=>a.invoice).length};

 function download(text:string,name:string){const url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
 function open(value: string) { setModal(value); }

 async function changeStatus() {
   if (!customer || savingStatus) return;
   const status = customer.status === "Active" ? "Suspended" : "Active";
   setSavingStatus(true);
   try {
     const registration = await updateCustomerStatus(customer.id, status);
     setCustomer(previous => previous?.id === customer.id ? { ...previous, status: registration.status } : previous);
     setData(previous => previous.registration?.id === customer.id ? { ...previous, registration } : previous);
     setModal("");
     setMessage("Customer status updated.");
   } catch (failure) {
     setMessage(failure instanceof Error ? failure.message : "Unable to update customer status.");
     setModal("");
   } finally {
     setSavingStatus(false);
   }
 }
 return <div className="min-w-0 space-y-4 p-3 sm:p-6 text-[#1A1C1C]">
 <section className="rounded-lg border border-[#E2E2E2] bg-white p-4 flex flex-col 2xl:flex-row 2xl:items-center 2xl:justify-between gap-3"><div className="flex items-center gap-3 min-w-0"><div className="size-14 shrink-0 rounded-full bg-[#0A1F44] text-white grid place-items-center text-lg font-semibold">{customer.initials}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold text-[#0A1F44]">{customer.name}</h1><Badge className="bg-green-100 text-green-900">{customer.status}</Badge><Badge className="bg-[#EDF0FF] text-[#0A1F44]">{data.registration?data.registration.emailVerified?'Email Verified':'Email Verification Pending':'Verification not recorded'}</Badge></div><div className="flex flex-wrap gap-3 text-[13px] text-[#5D5F5F]">{[['Customer ID',customer.id],['Smart Mailbox',customer.mailbox],['Type',customer.type==='Personal'?'Individual':customer.type],['Registered',customer.registered],['Branch',data.registration?.branch||'Not recorded']].map(([k,v])=><span key={k}>{k}: <strong className="text-[#0A1F44]">{v}</strong></span>)}</div></div></div><div className="flex flex-wrap gap-2"><Button variant="outline" asChild><Link href="/admin/customers"><ArrowLeft/>Back to Customers</Link></Button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline">More Actions<ChevronDown/></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={()=>setTab('mailbox')}>View Smart Mailbox</DropdownMenuItem><DropdownMenuItem onSelect={()=>download(JSON.stringify(customer,null,2),`${customer.id}.txt`)}>Export Customer Summary</DropdownMenuItem><DropdownMenuItem onSelect={()=>open('suspend')}>{customer.status==='Active'?'Suspend':'Activate'} Account</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></section>
 {message&&<p role="status" className="rounded border bg-white p-3 text-sm">{message}</p>}
 <CustomerDetailSummary summary={summary}/>
 <section className="min-w-0 rounded-lg border border-[#E2E2E2] bg-white"><Tabs value={tab} onValueChange={setTab}><div className="overflow-x-auto border-b px-4"><TabsList className="h-auto w-max justify-start gap-4 rounded-none bg-transparent p-0">{tabs.map(([id,label],i)=><TabsTrigger key={id} value={id} className="rounded-none border-0 border-b-2 border-transparent px-0 py-3 text-[13px] shadow-none data-[state=active]:border-[#FF6A00] data-[state=active]:text-[#0A1F44] data-[state=active]:shadow-none">{label}{i>=2&&i<=9?` (${counts[id]??0})`:''}</TabsTrigger>)}</TabsList></div></Tabs><CustomerDetailTabs data={data} customer={customer} tab={tab} setTab={setTab} setModal={open} copyMailbox={()=>{void navigator.clipboard.writeText(customer.mailbox).then(()=>setMessage("Mailbox ID copied."),()=>setMessage("Clipboard unavailable."));}} downloadMailbox={()=>download(customer.mailbox,customer.mailbox+".txt")}/>{tab === "staff" && data.registration && <CustomerStaffTools key={customer.id} customer={data.registration} onUpdated={() => window.dispatchEvent(new Event(AUTH_EVENT))} />}</section>
 <Dialog open={modal === "qr" || modal === "suspend"} onOpenChange={open => { if (!open && !savingStatus) setModal(""); }}>
   <DialogContent>
     <DialogHeader>
       <DialogTitle>{modal === "qr" ? "Smart Mailbox QR" : "Confirm account status change"}</DialogTitle>
       <DialogDescription>{customer.mailbox}</DialogDescription>
     </DialogHeader>
     {modal === "qr" ? <QRCodeSVG value={customer.mailbox} /> :
       <Button disabled={savingStatus} onClick={() => void changeStatus()}>
         {savingStatus ? "Saving..." : customer.status === "Active" ? "Suspend account" : "Activate account"}
       </Button>}
   </DialogContent>
 </Dialog>
 </div>;
}
