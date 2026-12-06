import {
  Boxes,
  Calculator,
  CircleHelp,
  MapPin,
  Plus,
  ClipboardList,
  LayoutDashboard,
  Package,
  Receipt,
  ScanBarcode,
  Settings,
  Truck,
  User,
  Users,
  Warehouse,
} from 'lucide-react';
import type { Permission } from './permissions';

export const PUBLIC_NAV = [
  // { label: 'Home', href: '/' },
  { label: 'Track', href: '/track' },
  { label: 'Rates', href: '/rates' },
  { label: 'Services', href: '/services' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export const CUSTOMER_NAV = [
  { label: 'Dashboard', href: '/customer/dashboard', icon: LayoutDashboard },
  { label: 'My packages', href: '/customer/packages', icon: Package },
  { label: 'My USA address', href: '/customer/mailbox', icon: MapPin },
  { label: 'Package pre-alert', href: '/customer/packages/new', icon: Plus },
  { label: 'Shipping calculator', href: '/customer/shipping-calculator', icon: Calculator },
  { label: 'Getting started', href: '/customer/getting-started', icon: CircleHelp },
  { label: 'Invoices', href: '/customer/invoices', icon: Receipt },
  { label: 'Profile', href: '/customer/profile', icon: User },
];

export const ADMIN_NAV = [
  {
    label: 'Packages',
    href: '/admin/packages',
    icon: Package,
    permission: 'demo.packages.view',
    group: 'Warehouse',
  },
  {
    label: 'Scan packages',
    href: '/admin/scan',
    icon: ScanBarcode,
    permission: 'packages.receive',
    group: 'Warehouse',
  },
  {
    label: 'Shipment manifests',
    href: '/admin/manifests',
    icon: ClipboardList,
    permission: 'demo.manifests.view',
    group: 'Manifests',
  },
  {
    label: 'Arrivals and sorting',
    href: '/admin/jamaica',
    icon: Boxes,
    permission: 'demo.jamaica.view',
    group: 'Jamaica Ops',
  },
  {
    label: 'Sorting scanner',
    href: '/admin/sorting/scan',
    icon: ScanBarcode,
    permission: 'demo.sorting.scan',
    group: 'Jamaica Ops',
  },
  {
    label: 'Branch operations',
    href: '/admin/branch',
    icon: Truck,
    permission: 'demo.branch.view',
    group: 'Branch',
  },
  {
    label: 'Invoices and payments',
    href: '/admin/billing',
    icon: Receipt,
    permission: 'demo.billing.view',
    group: 'Billing & Payments',
  },
  {
    label: 'Customer directory',
    href: '/admin/customers',
    icon: Users,
    permission: 'demo.customers.view',
    group: 'Customers',
  },
  {
    label: 'Staff settings',
    href: '/admin/settings',
    icon: Settings,
    permission: 'demo.settings.view',
    group: 'Settings',
  },
] satisfies {
  label: string;
  href: string;
  icon: typeof Warehouse;
  permission: Permission;
  group: string;
}[];
