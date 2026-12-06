"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "@/components/shared/AdminLink";
import { ArrowRight, Users, BellRing, Clock, Inbox, Receipt, Truck, PlaneTakeoff, PlaneLanding, CalendarDays, MapPin, ClipboardCheck, AlertCircle } from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card } from "@/components/portal-ui/card";
import { Button } from "@/components/portal-ui/button";
import { Badge } from "@/components/portal-ui/badge";
import { Skeleton } from "@/components/portal-ui/skeleton";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/portal-ui/table";
import { getAdminDashboard } from "@/api/adminDashboard.api";
import type { AdminDashboardData, DashboardTable } from "@/types/adminDashboard";
const navy = "#0A1F44", orange = "#FF6A00";
const metrics = [
    { title: "Total Customers", description: "Active Mailbox accounts", icon: Users, path: "/admin/customers", tone: "bg-[#EDF0FF] text-[#0A1F44]" },
    { title: "New Pre-alerts", description: "Awaiting admin review", icon: BellRing, path: "/admin/warehouse/pre-alerts", tone: "bg-[#FFEDE6] text-[#A14000]", urgent: true },
    { title: "Upcoming Parcels", description: "Expected at FL warehouse", icon: Clock, path: "/admin/warehouse/upcoming-parcels", tone: "bg-[#EDF0FF] text-[#0A1F44]" },
    { title: "Received Today", description: "Logged at USA hub", icon: Inbox, path: "/admin/warehouse/packages", tone: "bg-[#DCFCE7] text-[#14532D]" },
    { title: "Pending Invoices", description: "Awaiting invoice approval", icon: Receipt, path: "/admin/billing/invoices", tone: "bg-[#FFEDE6] text-[#A14000]", urgent: true },
    { title: "Ready to Dispatch", description: "Approved for manifest", icon: Truck, path: "/admin/manifests", tone: "bg-[#FFEDE6] text-[#A14000]", urgent: true },
    { title: "In Transit", description: "En route to Jamaica", icon: PlaneTakeoff, path: "/admin/warehouse/packages", tone: "bg-[#DBEAFE] text-[#1E3A8A]" },
    { title: "Arrived in Jamaica", description: "Arrived at destination", icon: PlaneLanding, path: "/admin/warehouse/packages", tone: "bg-[#DCFCE7] text-[#14532D]" }
];
const actions = [{ label: "Review Pre-alerts", icon: ClipboardCheck, path: metrics[1].path, style: "border border-[#E2E2E2] bg-white text-[#0A1F44] hover:border-[#0A1F44]" }, { label: "Receive Parcel", icon: Inbox, path: "/admin/warehouse/receive", style: "border border-[#FF6A00] bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00]" }, { label: "Generate Invoice", icon: Receipt, path: metrics[4].path, style: "border border-[#0A1F44] bg-[#0A1F44] text-white hover:bg-[#14305F]" }, { label: "Create Manifest", icon: Truck, path: metrics[5].path, style: "border border-[#E2E2E2] bg-white text-[#0A1F44] hover:border-[#0A1F44]" }];

// ---------- Action Required items ----------
const tasks = [
    { i: 1, title: "Pre-alerts awaiting review", desc: "Verify customer invoices and accept incoming parcel declarations.", action: "Review Pre-alerts" },
    { i: 4, title: "Invoices awaiting admin approval", desc: "Confirmed weights and shipping methods Awaiting invoice approval.", action: "Generate Invoices" },
    { i: 5, title: "Packages ready for dispatch", desc: "Assign approved parcels to Air or Sea manifests.", action: "Create Manifest" },
];

// ---------- Shared styles ----------
const card = "gap-0 rounded-xl border-[#E5E7EB] bg-white py-0 shadow-sm";
const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] focus-visible:ring-offset-2";
const textLink = "inline-flex items-center gap-1 text-xs font-semibold text-[#0A1F44] hover:text-[#FF6A00]";

function Status({ value }: { value: string }) { const tone = value === "Rejected" ? "bg-[#FFDAD6] text-[#410002]" : value === "Correction Required" ? "bg-[#FFEDE6] text-[#A14000]" : value === "Pending Review" || value === "Awaiting invoice approval" || value === "Ready to Dispatch" ? "bg-[#FEF3C7] text-[#78350F]" : value === "Received at Warehouse" ? "bg-[#DBEAFE] text-[#1E3A8A]" : "bg-[#DCFCE7] text-[#14532D]"; return <Badge className={`whitespace-nowrap rounded-full border-0 ${tone}`}>{value}</Badge> }

function SectionHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0F3] px-5 py-4">
            <div>
                <h2 className="text-[15px] font-semibold text-[#0A1F44]">{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-[#6B7280]">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-[#F3F4F6] text-[#9CA3AF]"><Inbox size={20} /></span>
            <p className="text-sm text-[#6B7280]">{text}</p>
        </div>
    );
}

function Legend({ color, label }: { color: string; label: string }) {
    return (
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
            <i className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />
            {label}
        </span>
    );
}

function RecentTable({ data }: { data: DashboardTable }) {
    return (
        <Card className={`${card} min-w-0 overflow-hidden`}>
            <SectionHeader title={data.title}>
                <Link className={textLink} href={data.link}>View All <ArrowRight size={14} /></Link>
            </SectionHeader>

            {data.rows.length ? (
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-[#F9FAFB]">
                            <TableRow className="hover:bg-transparent">
                                {[...data.headers, "Action"].map(h => (
                                    <TableHead key={h} className="whitespace-nowrap px-5 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] last:text-right">{h}</TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.rows.map(row => (
                                <TableRow key={row[0]} className="hover:bg-[#F9FAFB]">
                                    {row.map((v, i) => (
                                        <TableCell key={i} className={`whitespace-nowrap px-5 py-3.5 text-[13px] ${i === 0 ? "font-semibold text-[#0A1F44]" : "text-[#4B5563]"}`}>
                                            {i === row.length - 1 ? <Status value={v} /> : v}
                                        </TableCell>
                                    ))}
                                    <TableCell className="px-5 text-right">
                                        <Link className={`inline-flex h-8 items-center rounded-md border border-[#E2E2E2] bg-white px-3 text-xs font-semibold text-[#0A1F44] transition-colors hover:border-[#0A1F44] ${focusRing}`} href={`${data.link}/${encodeURIComponent(row[0])}`}>View</Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : <EmptyState text="No records yet." />}
        </Card>
    );
}

export default function AdminDashboardPage() {
    const [data, setData] = useState<AdminDashboardData | null>(null); const [error, setError] = useState(false); const [retry, setRetry] = useState(0);
    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            try {
                const result = await getAdminDashboard("7d");

                if (active) {
                    setData(result);
                    setError(false);
                }
            } catch {
                if (active) setError(true);
            }
        }

        loadDashboard();

        window.addEventListener("focus", loadDashboard);
        window.addEventListener("storage", loadDashboard);

        return () => {
            active = false;

            window.removeEventListener("focus", loadDashboard);
            window.removeEventListener("storage", loadDashboard);
        };
    }, [retry]);
    const date = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" }).format(new Date());
    const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(new Date()));
    const total = data?.shipping.reduce((a, b) => a + b.value, 0) ?? 0;

    return (
        <div className="min-w-0 space-y-6">
            {/* Page header */}
            <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#0A1F44] sm:text-[28px]">
                        Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, Admin
                    </h1>
                    <p className="mt-1 text-sm text-[#6B7280]">Here's what's happening across your logistics operations today.</p>
                </div>
                <div className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1 text-xs font-semibold text-[#0A1F44] shadow-sm">
                    {[{ icon: CalendarDays, label: date }, { icon: MapPin, label: "Florida, USA" }].map(({ icon: Icon, label }) => (
                        <span key={label} className="flex items-center gap-2 px-3 py-2">
                            <Icon size={15} className="text-[#FF6A00]" />{label}
                        </span>
                    ))}
                    <span className="rounded-lg bg-[#0A1F44] px-3 py-2 text-white">Last 7 Days</span>
                </div>
            </section>

            {error ? (
                <Card className={`${card} items-center p-10 text-center`}>
                    <span className="grid size-14 place-items-center rounded-full bg-[#FEE2E2]"><AlertCircle className="text-red-600" /></span>
                    <h2 className="my-4 font-semibold text-[#0A1F44]">Unable to load dashboard metrics</h2>
                    <Button className="bg-[#0A1F44] text-white hover:bg-[#14305F]" onClick={() => setRetry(v => v + 1)}>Retry</Button>
                </Card>
            ) : !data ? (
                <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-36 rounded-xl bg-white" />)}
                </div>
            ) : <>
                {/* KPI cards */}
                <section className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
                    {metrics.map(({ title, description, icon: Icon, path, tone, urgent }, i) => (
                        <Link key={title} href={path} className={`group rounded-xl ${focusRing}`}>
                            <Card className={`${card} relative h-full overflow-hidden p-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[#C7CDD8] group-hover:shadow-md sm:p-5`}>
                                {urgent && <span className="absolute inset-x-0 top-0 h-[3px] bg-[#FF6A00]" />}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[13px] font-medium text-[#6B7280]">{title}</p>
                                        <p className={`mt-2 text-3xl font-bold leading-none tabular-nums ${urgent ? "text-[#FF6A00]" : "text-[#0A1F44]"}`}>{data.counts[i] ?? 0}</p>
                                    </div>
                                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={20} /></span>
                                </div>
                                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0F1F4] pt-3 text-xs text-[#6B7280]">
                                    <span>{description}</span>
                                    <ArrowRight size={14} className="shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-[#FF6A00]" />
                                </div>
                            </Card>
                        </Link>
                    ))}
                </section>

                {/* Quick actions */}
                <section>
                    <h2 className="mb-3 text-[15px] font-semibold text-[#0A1F44]">Quick Actions</h2>
                    <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-4">
                        {actions.map(({ label, icon: Icon, path, style }) => (
                            <Link key={label} href={path} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 text-center text-[13px] font-semibold shadow-sm transition-colors ${focusRing} ${style}`}>
                                <Icon size={17} className="shrink-0" />{label}
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Charts */}
                <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
                    <Card className={`${card} min-w-0 xl:col-span-8`}>
                        <SectionHeader title="Parcel Activity" subtitle="Daily received parcels versus dispatched parcels">
                            <div className="flex flex-wrap gap-4">
                                <Legend color={navy} label="Received" />
                                <Legend color={orange} label="Dispatched" />
                            </div>
                        </SectionHeader>
                        {data.activity.length ? (
                            <div className="h-72 min-w-0 p-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.activity} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                        <CartesianGrid vertical={false} stroke="#EEF0F3" strokeDasharray="3 3" />
                                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6B7280" }} tickLine={false} axisLine={{ stroke: "#E5E7EB" }} />
                                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6B7280" }} tickLine={false} axisLine={false} />
                                        <Tooltip cursor={{ fill: "#F3F4F6" }} contentStyle={{ borderRadius: 10, borderColor: "#E5E7EB", fontSize: 12 }} />
                                        <Bar dataKey="received" name="Received" fill={navy} radius={[4, 4, 0, 0]} maxBarSize={24} />
                                        <Bar dataKey="dispatched" name="Dispatched" fill={orange} radius={[4, 4, 0, 0]} maxBarSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : <EmptyState text="No parcel activity recorded." />}
                    </Card>

                    <Card className={`${card} min-w-0 xl:col-span-4`}>
                        <SectionHeader title="Shipping Method Distribution" subtitle="Confirmed parcels by shipping method" />
                        {total > 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-5 p-5">
                                <div className="relative size-44 shrink-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.shipping} dataKey="value" nameKey="name" innerRadius={58} outerRadius={80} stroke="none" startAngle={90} endAngle={-270}>
                                                {data.shipping.map((s, i) => <Cell key={s.name} fill={i === 0 ? navy : orange} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                                        <b className="text-2xl text-[#0A1F44]">{total}</b>
                                        <span className="text-[11px] text-[#6B7280]">Total Parcels</span>
                                    </div>
                                </div>
                                <div className="w-full space-y-2">
                                    {data.shipping.map((s, i) => (
                                        <div key={s.name} className="flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] px-3 py-2">
                                            <Legend color={i === 0 ? navy : orange} label={s.name} />
                                            <span className="whitespace-nowrap text-xs font-semibold text-[#0A1F44]">{s.value} ({Math.round(s.value / total * 100)}%)</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : <EmptyState text="No confirmed shipments yet." />}
                        <p className="border-t border-[#EEF0F3] px-5 py-3 text-xs text-[#6B7280]">Confirmed method distribution for Phase 1 shipments.</p>
                    </Card>
                </section>

                {/* Action required */}
                <Card className={`${card} overflow-hidden`}>
                    <div className="flex items-center gap-2 border-b border-[#EEF0F3] px-5 py-4">
                        <ClipboardCheck size={18} className="text-[#B45309]" />
                        <h2 className="text-[15px] font-semibold text-[#0A1F44]">Action Required</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-3">
                        {tasks.map(t => {
                            const Icon = metrics[t.i].icon;
                            return (
                                <div key={t.i} className="flex flex-col rounded-xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#FEF3C7] text-[#78350F]"><Icon size={18} /></span>
                                        <span className="text-2xl font-bold tabular-nums text-[#0A1F44]">{data.counts[t.i]}</span>
                                    </div>
                                    <p className="mt-3 text-sm font-semibold text-[#0A1F44]">{t.title}</p>
                                    <p className="mb-4 mt-1 text-xs leading-5 text-[#6B7280]">{t.desc}</p>
                                    <Link href={metrics[t.i].path} className={`${textLink} mt-auto w-fit`}>{t.action} <ArrowRight size={14} /></Link>
                                </div>
                            );
                        })}
                    </div>
                </Card>

                {/* Recent records */}
                {data.tables.map(t => <RecentTable key={t.title} data={t} />)}
            </>}
        </div>
    );
}