"use client";

import { Users, User, Building2, UserPlus } from 'lucide-react';
import type { Customer } from '@/types/customer';
export function isThisMonth(value:string) { const d=new Date(value), n=new Date(); return d.getMonth()===n.getMonth() && d.getFullYear()===n.getFullYear(); }
export default function CustomerSummary({customers}:{customers:Customer[]}) {
 const cards=[['Total Customers',customers.length,'All registered accounts',Users,'bg-[#EDF0FF] text-[#0A1F44]'],['Personal Accounts',customers.filter(c=>c.type==='Personal').length,'Individual shoppers',User,'bg-blue-100 text-blue-900'],['Business Accounts',customers.filter(c=>c.type==='Business').length,'Commercial importers',Building2,'bg-[#FFEDE6] text-[#A14000]'],['New This Month',customers.filter(c=>isThisMonth(c.registered)).length,`Joined in ${new Date().toLocaleDateString('en-US',{month:'short',year:'numeric'})}`,UserPlus,'bg-green-100 text-green-900']] as const;
 return <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">{cards.map(([label,value,description,Icon,color])=><div key={label} className="rounded-lg border border-[#E2E2E2] bg-white p-4 flex flex-col gap-2"><div className="flex items-center justify-between gap-2 text-[13px] font-medium text-[#5D5F5F]"><span>{label}</span><span className={`size-8 shrink-0 rounded flex items-center justify-center ${color}`}><Icon size={18}/></span></div><div className="text-[26px] font-bold text-[#0A1F44] tabular-nums">{value}</div><p className="text-[13px] text-[#5D5F5F]">{description}</p></div>)}</section>;
}
