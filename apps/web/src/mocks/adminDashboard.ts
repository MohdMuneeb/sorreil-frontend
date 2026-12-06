import type { AdminDashboardData } from "@/types/adminDashboard";

export const demoDashboard: AdminDashboardData = {
  counts: [0, 0, 0, 0, 0, 0, 0, 0],

  activity: [
    { day: "Mon", received: 0, dispatched: 0 },
    { day: "Tue", received: 0, dispatched: 0 },
    { day: "Wed", received: 0, dispatched: 0 },
    { day: "Thu", received: 0, dispatched: 0 },
    { day: "Fri", received: 0, dispatched: 0 },
    { day: "Sat", received: 0, dispatched: 0 },
    { day: "Sun", received: 0, dispatched: 0 }
  ],

  shipping: [
    { name: "Air Freight", value: 0 },
    { name: "Sea Freight", value: 0 }
  ],

  tables: [
    {
      title: "Recent Pre-alerts",
      link: "/admin/warehouse/pre-alerts",
      headers: [
        "Pre-alert ID",
        "Customer Name",
        "Mailbox ID",
        "Retailer",
        "Shipping Preference",
        "Submitted Date",
        "Status"
      ],
      rows: []
    },
    {
      title: "Recent Warehouse Activity",
      link: "/admin/warehouse/packages",
      headers: [
        "Package ID",
        "Customer / Mailbox ID",
        "Tracking Number",
        "Actual Weight",
        "Confirmed Method",
        "Received Date & Time",
        "Status"
      ],
      rows: []
    },
    {
      title: "Recent Manifests",
      link: "/admin/manifests",
      headers: [
        "Manifest ID",
        "Shipping Method",
        "Total Parcels",
        "Total Weight",
        "Created Date",
        "Status"
      ],
      rows: []
    }
  ]
};