export type DateRange = "today" | "7d" | "30d";
export interface DashboardTable { title: string; link: string; headers: string[]; rows: string[][] }
export interface AdminDashboardData { counts: number[]; activity: {day:string; received:number; dispatched:number}[]; shipping: {name:string; value:number}[]; tables: DashboardTable[] }
