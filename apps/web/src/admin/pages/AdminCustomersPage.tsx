"use client";

import { useEffect,useState,useMemo } from 'react';
import { RefreshCw, Search, FilterX, Users, CloudOff } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Skeleton } from '@/components/portal-ui/skeleton';
import CustomerSummary,{isThisMonth} from '@/admin/components/CustomerSummary';
import CustomersTable from '@/admin/components/CustomersTable';
import { listCustomers } from '@/api/customers.api';
import type { Customer } from '@/types/customer';
// ---------- Shared styles ----------
const selectClass = 'h-10 w-full min-w-0 cursor-pointer rounded-lg border border-[#E2E2E2] bg-white px-3 text-[13px] font-medium text-[#0A1F44] shadow-sm outline-none transition hover:border-[#C9CED8] focus-visible:ring-2 focus-visible:ring-[#FF6A00]/50';
const panel = 'rounded-xl border border-[#E5E7EB] bg-white shadow-sm';
const pageButton = 'h-9 min-w-9 rounded-lg';

export default function AdminCustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState(false), [refresh, setRefresh] = useState(0);
    const [query, setQuery] = useState(''), [type, setType] = useState('all'), [status, setStatus] = useState('all'), [date, setDate] = useState('all'), [page, setPage] = useState(1), [size, setSize] = useState(10);

 useEffect(()=>{let active=true;setLoading(true);setError(false);listCustomers().then(data=>{if(active)setCustomers(data)}).catch(()=>{if(active)setError(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[refresh]);
 const filtered=useMemo(()=>customers.filter(c=>{const days=(Date.now()-new Date(c.registered).getTime())/86400000;return (type==='all'||c.type===type)&&(status==='all'||c.status===status)&&(date==='all'||(date==='month'?isThisMonth(c.registered):days>=0&&days<=Number(date)))&&[c.name,c.email,c.phone,c.mailbox,c.id].join(' ').toLowerCase().includes(query.trim().toLowerCase())}),[customers,type,status,date,query]);
 const pages=Math.max(1,Math.ceil(filtered.length/size)), current=Math.min(page,pages), start=(current-1)*size;
 function clear(){setQuery('');setType('all');setStatus('all');setDate('all');setPage(1)}
 function changeType(v:string){setType(v);setPage(1)}

    return (
        <main className="mx-auto w-full min-w-0 max-w-[1440px] space-y-6 p-4 font-[Montserrat,sans-serif] text-[#1A1C1C] lg:p-6">
            {/* Page header */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <span className="hidden size-12 shrink-0 place-items-center rounded-xl bg-[#0A1F44] text-white shadow-sm sm:grid">
                        <Users size={22} />
                    </span>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#0A1F44]">Customers</h1>
                        <p className="mt-1 text-sm text-[#6B7280]">Manage registered customers, account information and assigned Smart Mailboxes.</p>
                    </div>
                </div>
                <Button variant="outline" disabled={loading} onClick={() => setRefresh(v => v + 1)} className="h-10 w-full rounded-lg bg-white px-4 text-[#0A1F44] shadow-sm sm:w-auto">
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </Button>
            </header>

            {loading ? (
                <>
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl bg-gray-200" />)}
                    </div>
                    <Skeleton className="h-96 rounded-xl bg-gray-200" />
                </>
            ) : error ? (
                <div className={`${panel} flex flex-col items-center gap-3 p-10 text-center`}>
                    <span className="grid size-14 place-items-center rounded-full bg-[#FEE2E2]"><CloudOff className="text-red-700" /></span>
                    <h2 className="font-semibold text-[#0A1F44]">Unable to Load Customers</h2>
                    <p className="text-sm text-[#6B7280]">Please check your connection and try again.</p>
                    <Button onClick={() => setRefresh(v => v + 1)} className="bg-[#0A1F44] text-white hover:bg-[#14305F]">Retry</Button>
                </div>
            ) : (
                <>
                    <CustomerSummary customers={customers} />

                    <section className={`${panel} min-w-0 overflow-hidden`}>
                        {/* Account type tabs */}
                        <div className="flex flex-col gap-3 border-b border-[#EEF0F3] p-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-[#F3F4F6] p-1" aria-label="Account type">
                                {(['all', 'Personal', 'Business'] as const).map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        aria-pressed={type === t}
                                        onClick={() => changeType(t)}
                                        className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-[13px] font-semibold transition md:flex-none ${type === t ? 'bg-white text-[#0A1F44] shadow-sm' : 'text-[#6B7280] hover:text-[#0A1F44]'}`}
                                    >
                                        {t === 'all' ? 'All Customers' : `${t} Accounts`}
                                        <span className={`rounded-full px-2 py-0.5 text-[11px] leading-4 ${type === t ? 'bg-[#FF6A00] text-[#0A1F44]' : 'bg-white text-[#6B7280]'}`}>
                                            {customers.filter(c => t === 'all' || c.type === t).length}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <span className="text-[13px] text-[#6B7280]">
                                <b className="text-[#0A1F44]">{filtered.length}</b> customers matching filters
                            </span>
                        </div>

                        {/* Filters */}
                        <div className="grid grid-cols-1 gap-3 border-b border-[#EEF0F3] bg-[#F9FAFB] p-4 sm:grid-cols-2 xl:grid-cols-12">
                            <div className="relative sm:col-span-2 xl:col-span-4">
                                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
                                <Input type="search" aria-label="Search customers" placeholder="Search name, email, phone or Mailbox ID..." className="h-10 rounded-lg border-[#E2E2E2] bg-white pl-9 text-[13px] shadow-sm" value={query} onChange={e => { setQuery(e.target.value); setPage(1) }} />
                            </div>
                            <div className="min-w-0 xl:col-span-2">
                                <select aria-label="Account type" className={selectClass} value={type} onChange={e => changeType(e.target.value)}>
                                    <option value="all">Account Type: All</option>
                                    <option>Personal</option>
                                    <option>Business</option>
                                </select>
                            </div>
                            <div className="min-w-0 xl:col-span-2">
                                <select aria-label="Account status" className={selectClass} value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
                                    <option value="all">Status: All</option>
                                    <option>Active</option>
                                    <option>Pending Verification</option>
                                    <option>Suspended</option>
                                </select>
                            </div>
                            <div className="min-w-0 xl:col-span-2">
                                <select aria-label="Registration date" className={selectClass} value={date} onChange={e => { setDate(e.target.value); setPage(1) }}>
                                    <option value="all">Registered: All Dates</option>
                                    <option value="7">Last 7 Days</option>
                                    <option value="30">Last 30 Days</option>
                                    <option value="month">This Month</option>
                                </select>
                            </div>
                            <Button variant="outline" className="h-10 rounded-lg bg-white text-xs text-[#0A1F44] shadow-sm xl:col-span-2" onClick={clear}>
                                <FilterX size={16} />
                                Clear Filters
                            </Button>
                        </div>

                        {/* Table, pagination and empty state */}
                        {filtered.length ? (
                            <>
                                <div className="min-w-0 overflow-x-auto">
                                    <CustomersTable rows={filtered.slice(start, start + size)} />
                                </div>

                                <footer className="flex flex-col items-center gap-3 border-t border-[#EEF0F3] bg-[#F9FAFB] p-4 text-[13px] text-[#6B7280] lg:flex-row lg:justify-between">
                                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                                        <span>Showing {start + 1}–{Math.min(start + size, filtered.length)} of {filtered.length} customers</span>
                                        <label className="flex items-center gap-2">
                                            Rows per page:
                                            <select className="h-9 cursor-pointer rounded-lg border border-[#E2E2E2] bg-white px-2 font-medium text-[#0A1F44]" value={size} onChange={e => { setSize(Number(e.target.value)); setPage(1) }}>
                                                {[10, 25, 50].map(n => <option key={n}>{n}</option>)}
                                            </select>
                                        </label>
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-1">
                                        <Button size="sm" variant="outline" className={`${pageButton} bg-white`} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button>
                                        {Array.from({ length: pages }, (_, i) => i + 1)
                                            .filter(n => n === 1 || n === pages || Math.abs(n - current) <= 1)
                                            .map(n => (
                                                <Button key={n} size="sm" variant={n === current ? 'default' : 'outline'} className={`${pageButton} ${n === current ? 'bg-[#0A1F44] text-white hover:bg-[#14305F]' : 'bg-white'}`} onClick={() => setPage(n)}>{n}</Button>
                                            ))}
                                        <Button size="sm" variant="outline" className={`${pageButton} bg-white`} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</Button>
                                    </div>
                                </footer>
                            </>
                        ) : (
                            <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
                                <span className="grid size-14 place-items-center rounded-full bg-[#EEF1F7]"><Users className="text-[#0A1F44]" /></span>
                                <h2 className="font-semibold text-[#0A1F44]">{customers.length ? 'No matching customers found' : 'No customers registered yet.'}</h2>
                                <p className="max-w-md text-sm text-[#6B7280]">{customers.length ? 'Try adjusting or clearing your filters.' : 'Customers will appear here once they create an account on the Sorreil Logistics website.'}</p>
                                {customers.length > 0 && <Button onClick={clear} className="bg-[#0A1F44] text-white hover:bg-[#14305F]">Clear Filters</Button>}
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}