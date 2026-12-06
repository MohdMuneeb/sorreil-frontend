"use client";

import { Construction, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/portal-ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/portal-ui/dialog";

const featureDetails: Record<string, {
  description: string;
  features: string[];
}> = {

  "Bag & Pallet Management": {
    description:
      "Organize and consolidate packages for efficient international shipments.",
    features: [
      "Bag and pallet creation",
      "Package consolidation",
      "Barcode identification",
      "Dispatch verification",
    ],
  },

  "Jamaica Warehouse": {
    description:
      "Manage incoming shipments and warehouse operations in Jamaica.",
    features: [
      "Port arrival and customs clearance",
      "Barcode scanning and package sorting",
      "Manifest reconciliation",
      "Manager review and approval",
      "Branch allocation and dispatch",
    ],
  },

  "Payments & COD": {
    description:
      "Manage freight payments and payment collection operations.",
    features: [
      "Payment gateway integration",
      "Cash on delivery management",
      "Payment reconciliation",
      "Payment verification",
    ],
  },

  "Staff Management": {
    description:
      "Manage staff accounts, responsibilities and access permissions.",
    features: [
      "Staff account creation",
      "Role-based access control",
      "Warehouse and branch assignments",
      "Staff activity records",
    ],
  },

  "Cashier & Accounts": {
    description:
      "Manage branch-level cashier and accounting operations.",
    features: [
      "Cashier session management",
      "Cash and card payment recording",
      "Receipt generation",
      "Daily closing and reconciliation",
    ],
  },

  "Deliveries & Pickups": {
    description:
      "Manage package collection and last-mile delivery services.",
    features: [
      "Delivery requests and quotations",
      "Pickup scheduling",
      "Delivery status updates",
      "Proof of delivery and collection",
    ],
  },

  "Reports & Analytics": {
    description:
      "Access operational and financial performance reports.",
    features: [
      "Shipment performance reports",
      "Warehouse inventory reports",
      "Revenue and payment reports",
      "Branch-level analytics",
    ],
  },

  "Getting Started": {
    description:
      "A guided onboarding experience for new customers.",
    features: [
      "Account setup guidance",
      "Smart Mailbox instructions",
      "First shipment walkthrough",
      "Customer onboarding checklist",
    ],
  },

  "Settings": {
    description:
      "Manage platform configuration and administrative preferences.",
    features: [
      "System configuration",
      "Branch and warehouse settings",
      "Shipping and billing preferences",
      "Notification preferences",
    ],
  },

  "Notifications": {
    description:
      "A centralized notification center for operational updates.",
    features: [
      "Warehouse activity alerts",
      "Shipment status notifications",
      "Billing and payment alerts",
      "Administrative announcements",
    ],
  },

  "Support": {
    description:
      "Get assistance with shipments, payments and account-related queries.",
    features: [
      "Support ticket creation",
      "Shipment-related enquiries",
      "Ticket status tracking",
      "Customer support communication",
    ],
  },

};

interface Props {
  feature: string;
  onClose: () => void;
}

export default function UpcomingFeatureDialog({
  feature,
  onClose,
}: Props) {

  const details = featureDetails[feature];

  return (
    <Dialog
      open={Boolean(feature)}
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-32px)] max-w-[480px] overflow-y-auto rounded-xl bg-white p-6">

        <DialogHeader className="items-center gap-3 text-center sm:text-center">

          <div className="flex size-16 items-center justify-center rounded-2xl bg-[#FFF0E5]">
            <Construction
              size={30}
              className="text-[#FF6A00]"
            />
          </div>

          <span className="rounded-full bg-[#F2F2F2] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0A1F44]">
            Upcoming Development
          </span>

          <DialogTitle className="text-xl font-bold text-[#0A1F44]">
            {feature}
          </DialogTitle>

          <DialogDescription className="text-sm leading-6 text-gray-500">
            {details?.description ||
              "This feature is planned for a future development milestone."}
          </DialogDescription>

        </DialogHeader>

        <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs leading-5 text-orange-900">
          This feature is part of an upcoming development
          milestone and is not yet available in the current
          review build.
        </div>

        {details && (
          <div className="space-y-3 rounded-lg border border-[#E2E2E2] p-4">

            <h3 className="text-sm font-bold text-[#0A1F44]">
              Planned Features
            </h3>

            {details.features.map(item => (
              <div
                key={item}
                className="flex items-start gap-2 text-xs leading-5 text-gray-600"
              >
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-[#0A1F44]"
                />

                <span>{item}</span>
              </div>
            ))}

          </div>
        )}

        <p className="text-center text-[11px] leading-5 text-gray-500">
          Planned functionality is subject to final
          requirements and approval.
        </p>

        <Button
          onClick={onClose}
          className="w-full bg-[#0A1F44] text-white hover:bg-[#1D2F55]"
        >
          Understood
        </Button>

      </DialogContent>
    </Dialog>
  );
}