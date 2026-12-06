import { LayoutDashboard, Users, BellRing, Clock, Inbox, Package, Receipt, Truck, Boxes, Warehouse, CreditCard, Contact, Wallet, Route, ChartNoAxesCombined } from "lucide-react";
export const adminGroups = [
 {title:"OVERVIEW", items:[{label:"Dashboard",path:"/admin/dashboard",icon:LayoutDashboard}]},
 {title:"CUSTOMER MANAGEMENT",items:[{label:"Customers",path:"/admin/customers",icon:Users}]},
 {title:"WAREHOUSE OPERATIONS",items:[{label:"Incoming Pre-alerts",path:"/admin/warehouse/pre-alerts",icon:BellRing},{label:"Upcoming Parcels",path:"/admin/warehouse/upcoming-parcels",icon:Clock},{label:"Receive Parcel",path:"/admin/warehouse/receive",icon:Inbox},{label:"All Packages",path:"/admin/warehouse/packages",icon:Package}]},
 {title:"BILLING & SHIPPING",items:[{label:"Billing & Invoices",path:"/admin/billing/invoices",icon:Receipt},{label:"Manifests & Dispatch",path:"/admin/manifests",icon:Truck}]}
];
export const upcoming = [{label:"Bag & Pallet Management",icon:Boxes},{label:"Jamaica Warehouse",icon:Warehouse},{label:"Payments & COD",icon:CreditCard},{label:"Staff Management",icon:Contact},{label:"Cashier & Accounts",icon:Wallet},{label:"Deliveries & Pickups",icon:Route},{label:"Reports & Analytics",icon:ChartNoAxesCombined}];
