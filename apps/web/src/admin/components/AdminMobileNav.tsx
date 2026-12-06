"use client";

import { Sheet, SheetContent, SheetTitle } from "@/components/portal-ui/sheet";
import AdminSidebar from "./AdminSidebar";
export default function AdminMobileNav({open,onOpenChange,onComingSoon}:{open:boolean;onOpenChange:(v:boolean)=>void;onComingSoon:(name:string)=>void}) {
 return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent side="left" className="w-64 border-0 bg-[#0A1F44] p-0 text-white"><SheetTitle className="sr-only">Admin navigation</SheetTitle><AdminSidebar onNavigate={()=>onOpenChange(false)} onComingSoon={name=>{onOpenChange(false);onComingSoon(name)}}/></SheetContent></Sheet>
}
