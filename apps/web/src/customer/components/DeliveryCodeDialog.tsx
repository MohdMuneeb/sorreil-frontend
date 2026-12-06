"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, Info, CheckCircle2, ChevronDown } from "lucide-react";

import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { Label } from "@/components/portal-ui/label";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/portal-ui/dialog";

import {
  listEligibleDeliveryPackages,
  getDeliveryCode,
  requireDeliveryCode,
  saveDeliveryCode,
} from "@/api/deliveryCodes.api";

import type { PreAlert } from "@/types/preAlert";

const steps = [
  "Find the delivery code in your Amazon app or email.",
  "Select the corresponding pre-alert.",
  "Submit the code before delivery to our Florida warehouse.",
];

const labelStyle = "text-[13px] font-semibold text-[#0A1F44]";

export default function DeliveryCodeDialog() {
  const [open, setOpen] = useState(false);
  const [packages, setPackages] = useState<PreAlert[]>([]);
  const [selected, setSelected] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [required, setRequired] = useState(false);
  const [codeLoading, setCodeLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    let active = true;

    setSelected("");
    setRequired(false);
    setCode("");
    setError("");
    setSuccess(false);
    setPackages([]);
    setLoading(true);

    listEligibleDeliveryPackages()
      .then(rows => {
        if (active) setPackages(rows);
      })
      .catch(() => {
        if (active) setError("Unable to load packages.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !selected) {
      setCodeLoading(false);
      return;
    }
    let active = true;
    setCodeLoading(true);
    void getDeliveryCode(selected, "customer").then(
      result => { if (active) { setCode(result?.code ?? ""); setRequired(result?.required ?? false); } },
      () => { if (active) setError("Unable to load the delivery code."); }
    ).finally(() => { if (active) setCodeLoading(false); });
    return () => { active = false; };
  }, [open, selected]);

  function selectPackage(id: string) {
    setSelected(id);
    setRequired(false);
    setCodeLoading(Boolean(id));
    setCode("");
    setError("");
  }

  async function handleSave() {
    if (!selected || codeLoading || saving) return;

    setError("");
    setSaving(true);

    try {
      await saveDeliveryCode(selected, code);
      setSuccess(true);
      setCode("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to save delivery code."
      );
    } finally {
      setSaving(false);
    }
  }

  async function markRequired() {
    if (!selected || codeLoading || saving) return;
    setSaving(true);
    setError("");
    try {
      const result = await requireDeliveryCode(selected);
      setRequired(result.required);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to mark the code required.");
    } finally {
      setSaving(false);
    }
  }

  const stepList = (numberStyle: string) => (
    <ol className="space-y-3">
      {steps.map((step, i) => (
        <li key={step} className="flex items-start gap-2.5 text-xs leading-5">
          <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${numberStyle}`}>
            {i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="min-h-10 gap-2 rounded-lg border-[#0A1F44] bg-white text-[13px] text-[#0A1F44] hover:bg-[#EDF0FF]"
      >
        <KeyRound className="size-4" />
        Add Delivery Code
      </Button>

      <Dialog
        open={open}
        onOpenChange={value => {
          if (!saving) setOpen(value);
        }}
      >
        {/* Scrollbar stays hidden; scrolling only works as a fallback on very short screens */}
        <DialogContent className="block max-h-[calc(100dvh-1rem)] w-[calc(100%-1.5rem)] overflow-y-auto overflow-x-hidden rounded-2xl bg-white p-0 [scrollbar-width:none] sm:max-w-[460px] md:max-w-[720px] [&::-webkit-scrollbar]:hidden">
          <div className="grid grid-cols-1 md:grid-cols-[250px_minmax(0,1fr)]">

            {/* Help panel (desktop) */}
            <aside className="hidden flex-col gap-4 bg-[#0A1F44] p-5 text-white md:flex">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#FF6A00] text-[#0A1F44]">
                <KeyRound className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">
                  When should I add a delivery code?
                </h3>
                <p className="mt-1 text-xs leading-5 text-gray-300">
                  If Amazon requires a security code for your package delivery:
                </p>
              </div>
              {stepList("bg-white/15 text-white")}
            </aside>

            {/* Form */}
            <div className="min-w-0 p-5">
              <div className="pr-7">
                <DialogTitle className="text-lg font-bold text-[#0A1F44]">
                  Add Delivery Code
                </DialogTitle>
                <DialogDescription className="mt-1 text-xs leading-5">
                  Help us receive your package securely at our Florida warehouse.
                </DialogDescription>
              </div>

              {success ? (
                <div className="space-y-3 py-8 text-center">
                  <CheckCircle2 className="mx-auto size-12 text-green-600" />
                  <h3 className="font-bold text-[#0A1F44]">Delivery Code Saved</h3>
                  <p className="text-[13px] text-gray-500">
                    Your delivery code has been saved for the selected package.
                  </p>
                  <Button
                    className="h-10 w-full rounded-lg bg-[#0A1F44] text-white hover:bg-[#1D2F55]"
                    onClick={() => setOpen(false)}
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form
                  className="mt-4 space-y-3"
                  onSubmit={e => {
                    e.preventDefault();
                    handleSave();
                  }}
                >
                  {/* Help (mobile): collapsed to save height */}
                  <details className="group rounded-lg bg-[#F4F6FC] px-3 py-2 md:hidden">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-[#0A1F44]">
                      When should I add a delivery code?
                      <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" />
                    </summary>
                    <p className="my-2 text-xs text-gray-600">
                      If Amazon requires a security code for your package delivery:
                    </p>
                    <div className="text-gray-600">{stepList("bg-[#0A1F44] text-white")}</div>
                  </details>

                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-package" className={labelStyle}>
                      Select Package *
                    </Label>
                    <select
                      id="delivery-package"
                      value={selected}
                      disabled={loading || codeLoading || saving}
                      onChange={e => selectPackage(e.target.value)}
                      className="h-10 w-full min-w-0 truncate rounded-lg border border-gray-300 bg-white px-3 text-[13px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
                      required
                    >
                      <option value="">
                        {loading ? "Loading packages..." : "Select an expected package"}
                      </option>
                      {packages.map(pkg => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.retailer} - {pkg.product}
                          {" | "}{pkg.trackingNumber}
                        </option>
                      ))}
                    </select>

                    {!loading && packages.length === 0 && (
                      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                        No expected packages found. Please create a pre-alert first.
                        <Link
                          href="/customer/pre-alerts/create"
                          onClick={() => setOpen(false)}
                          className="ml-1 font-semibold underline"
                        >
                          Create Pre-alert
                        </Link>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-code" className={labelStyle}>
                      Delivery Security Code *
                    </Label>
                    {selected && (required ? <p className="text-xs font-semibold text-amber-800">Delivery Security Code Required</p> :
                      <Button type="button" variant="outline" size="sm" disabled={codeLoading || saving} onClick={() => void markRequired()}>
                        Mark code required
                      </Button>)}
                    <Input
                      id="delivery-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={6}
                      value={code}
                      disabled={!selected || codeLoading || saving}
                      onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="000000"
                      className="h-11 rounded-lg text-center font-mono text-lg font-semibold tracking-[8px]"
                      required
                    />
                    <p className="text-[11px] leading-4 text-gray-500">
                      Enter only the delivery security code, never a signup code or Amazon account login OTP.
                    </p>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg bg-[#F8F8F8] px-3 py-2 text-[11px] leading-4 text-gray-500">
                    <Info className="size-3.5 shrink-0" />
                    <p>
                      You can update your code until your package is received. No code is needed if your retailer does not require one.
                    </p>
                  </div>

                  {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="grid grid-cols-[1fr_2fr] gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={saving}
                      onClick={() => setOpen(false)}
                      className="h-10 rounded-lg text-[13px]"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || codeLoading || saving || !selected || code.length !== 6}
                      className="h-10 rounded-lg bg-[#FF6A00] text-[13px] font-semibold text-[#0A1F44] hover:bg-[#E05E00]"
                    >
                      {saving ? "Saving..." : "Save Delivery Code"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}