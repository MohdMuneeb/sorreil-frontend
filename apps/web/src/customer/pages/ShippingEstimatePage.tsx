"use client";


import { useEffect, useState } from 'react';
import Link from "next/link";
import { useParams } from "next/navigation";
import PaymentOptions from '@/customer/components/PaymentOptions';
import {
  ArrowLeft,
  Printer,
  Download,
  Package,
  Info,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { getShippingEstimate } from '@/api/shippingEstimate.api';

type Estimate = NonNullable<
  Awaited<ReturnType<typeof getShippingEstimate>>
>;

const money = (value: number) =>
  `USD ${value.toFixed(2)}`;

function Field({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[#5D5F5F]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#0A1F44] break-words">
        {value ?? 'Not available'}
      </p>
    </div>
  );
}

export default function ShippingEstimatePage() {
  const { id } = useParams<{ id: string }>();

  const [data, setData] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(false);
    setData(null);

    if (!id) {
      setLoading(false);
      return;
    }

    getShippingEstimate(id)
      .then(result => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const printBill = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="p-6 text-sm text-[#5D5F5F]">
        Loading shipping estimate...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 space-y-3">
        <h2 className="font-semibold text-[#0A1F44]">
          Shipping estimate unavailable
        </h2>

        <Link
          href="/customer/packages"
          className="text-sm underline"
        >
          Back to My Packages
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6 space-y-5">

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          #shipping-estimate-bill,
          #shipping-estimate-bill * {
            visibility: visible !important;
          }

          #shipping-estimate-bill {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }

          .no-print {
            display: none !important;
          }

          html, body, #root {
            height: auto !important;
            overflow: visible !important;
          }

          @page {
            size: A4;
            margin: 12mm;
          }
        }
      `}</style>

      {/* Page Header */}
      <section className="no-print space-y-3">

        <Link
          href={`/customer/packages/${data.packageId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1F44] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Package Details
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-2xl font-bold text-[#0A1F44]">
              Shipping Estimate
            </h1>

            <p className="mt-1 text-sm text-[#5D5F5F]">
              Review your estimated shipping charges.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <Button
              variant="outline"
              onClick={printBill}
            >
              <Printer size={16} />
              Print Bill
            </Button>

            <Button
              onClick={printBill}
              className="bg-[#0A1F44] text-white hover:bg-[#1D2F55]"
            >
              <Download size={16} />
              Save as PDF
            </Button>

          </div>
        </div>
      </section>

      {/* Printable Bill */}
      <section
        id="shipping-estimate-bill"
        className="rounded-xl border border-[#E2E2E2] bg-white p-5 sm:p-8 space-y-6"
      >

        {/* Branding */}
        <div className="flex flex-wrap justify-between gap-4 border-b border-[#E2E2E2] pb-5">

          <div>
            <h2 className="text-3xl font-bold text-[#0A1F44]">
              SORREIL
            </h2>

            <p className="text-xs font-bold tracking-[4px] text-[#FF6A00]">
              LOGISTICS
            </p>

            <p className="mt-2 text-xs text-[#5D5F5F]">
              Reliable shipping. Personal service.
            </p>
          </div>

          <div className="sm:text-right">
            <h2 className="text-lg font-bold text-[#0A1F44]">
              SHIPPING ESTIMATE
            </h2>

            <p className="mt-1 text-xs break-all text-[#5D5F5F]">
              {data.id}
            </p>

            <span className="mt-2 inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#78350F]">
              Not a Final Invoice
            </span>
          </div>
        </div>

        {/* Customer Information */}
        <section className="space-y-3">

          <h3 className="font-semibold text-[#0A1F44]">
            Customer Information
          </h3>

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-4">

            <Field
              label="Customer Name"
              value={data.customerName}
            />

            <Field
              label="Mailbox ID"
              value={data.mailboxId}
            />

            <Field
              label="Origin"
              value={data.origin}
            />

            <Field
              label="Destination"
              value={data.destination}
            />

          </div>
        </section>

        {/* Package Information */}
        <section className="space-y-3">

          <h3 className="flex items-center gap-2 font-semibold text-[#0A1F44]">
            <Package size={18} />
            Package Information
          </h3>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">

            <Field label="Package ID" value={data.packageId} />

            <Field label="Pre-alert ID" value={data.preAlertId} />

            <Field label="Product" value={data.product} />

            <Field label="Retailer" value={data.retailer} />

            <Field
              label="Shipping Method"
              value={data.shippingMethod}
            />

            <Field
              label="Received Date"
              value={new Date(data.receivedDate).toLocaleDateString('en-GB')}
            />

          </div>
        </section>

        {/* Actual Measurements */}
        <section className="space-y-3 border-t border-[#E2E2E2] pt-5">

          <h3 className="font-semibold text-[#0A1F44]">
            Package Measurements
          </h3>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

            <div className="rounded-lg border p-3">
              <Field
                label="Actual Weight"
                value={`${data.weight.toFixed(2)} LB`}
              />
              <p className="mt-1 text-xs text-[#5D5F5F]">
                {data.weightKg.toFixed(2)} KG
              </p>
            </div>

            <div className="rounded-lg border p-3">
              <Field
                label="Dimensions"
                value={`${data.length} × ${data.width} × ${data.height} in`}
              />
            </div>

            <div className="rounded-lg border p-3">
              <Field
                label="Volumetric Weight"
                value={`${data.volumetricWeight.toFixed(2)} LB`}
              />
            </div>

            <div className="rounded-lg border border-[#0A1F44] bg-[#F5F7FC] p-3">
              <Field
                label="Chargeable Weight"
                value={`${data.chargeableWeight.toFixed(2)} LB`}
              />
            </div>

          </div>
        </section>

        {/* Charges Breakdown */}
        <section className="space-y-3">

          <h3 className="font-semibold text-[#0A1F44]">
            Estimated Charges Breakdown
          </h3>

          <div className="overflow-x-auto rounded-lg border border-[#E2E2E2]">

            <table className="w-full text-left text-sm">

              <thead className="bg-[#F8F8F8] text-xs text-[#5D5F5F]">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2E2E2]">

                <tr>
                  <td className="p-3">
                    <p className="font-medium">
                      Shipping Freight
                    </p>
                    <p className="mt-1 text-xs text-[#5D5F5F]">
                      {data.chargeableWeight.toFixed(2)} LB
                      × {money(data.rate)}
                    </p>
                  </td>
                  <td className="p-3 text-right font-mono">
                    {money(data.freight)}
                  </td>
                </tr>

                <tr>
                  <td className="p-3">Handling Charges</td>
                  <td className="p-3 text-right font-mono">
                    {money(data.handling)}
                  </td>
                </tr>

                {data.other > 0 && (
                  <tr>
                    <td className="p-3">Other Charges</td>
                    <td className="p-3 text-right font-mono">
                      {money(data.other)}
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F5F7FC] border border-[#E2E2E2] p-4">

            <div>
              <p className="font-semibold text-[#0A1F44]">
                Estimated Total
              </p>

              <p className="text-xs text-[#5D5F5F]">
                All amounts in USD
              </p>
            </div>

            <strong className="text-2xl font-bold text-[#0A1F44]">
              {money(data.total)}
            </strong>

          </div>
        </section>

        {/* Important Note */}
        <div className="flex items-start gap-3 rounded-lg border border-[#F5D6A0] bg-[#FFF8ED] p-4">

          <Info
            size={20}
            className="shrink-0 text-[#B45309]"
          />

          <div className="text-xs leading-5 text-[#78350F]">

            <p className="font-bold">
              Important Information
            </p>

            <p className="mt-1">
              This document is a shipping estimate based on
              measurements recorded at our USA warehouse.
              Customs duties, taxes and additional charges
              may apply. Your final invoice will be issued
              after processing and approval in Jamaica.
              No payment is currently due against this estimate.
            </p>

          </div>
        </div>

        <footer className="border-t border-[#E2E2E2] pt-4 text-center text-xs text-[#5D5F5F]">
          Thank you for choosing Sorreil Logistics.
        </footer>

      </section>
        <PaymentOptions
        key={data.packageId}
        packageId={data.packageId}
      />

    </main>
  );
}
