"use client";

import { useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import type { ReactNode } from "react";
import { getCustomerProfile, getSmartMailbox } from "@/api/customerProfile.api";
import Link from "next/link";
import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/portal-ui/dialog";
import { ArrowLeft, ArrowRight, Calculator, Check, CheckCircle, ChevronDown, ChevronRight, Copy, ExternalLink, Footprints, Info, Mailbox, Package, Plane, ShieldCheck, Ship } from "lucide-react";

/* ---------- Styles ---------- */
const panel = "min-w-0 rounded-xl border border-[#E2E2E2] bg-white p-4 shadow-sm sm:p-5";
const soft = "rounded-lg border border-[#E2E2E2] bg-[#FAFBFC] p-3 sm:p-4";
const white = "rounded-lg border border-[#E2E2E2] bg-white p-3";
const muted = "text-[#5D5F5F]";
const subheading = "text-sm font-semibold text-[#0A1F44]";
const tag = "rounded-full bg-[#DBEAFE] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A8A]";
const btn = "h-auto min-h-9 whitespace-normal rounded-lg px-3 text-xs font-semibold shadow-none";
const orange = `${btn} bg-[#FF6A00] text-[#0A1F44] hover:bg-[#E05E00] hover:text-[#0A1F44]`;
const navy = `${btn} bg-[#0A1F44] text-white hover:bg-[#1D2F55] hover:text-white`;
const outline = `${btn} border border-[#E2E2E2] bg-white text-[#0A1F44] hover:bg-[#F8F8F8]`;
const linkBox = "inline-flex items-center justify-center gap-1.5";

/* ---------- Static content ---------- */
const stepTitles = ["Get Your Address", "Choose a Store", "Enter Shipping Details", "Place Your Order", "Find Tracking & Invoice", "Submit Pre-alert"];
const stores = [["Amazon", "https://www.amazon.com"], ["Walmart", "https://www.walmart.com"], ["eBay", "https://www.ebay.com"]];
const practiceFields = [
  { key: "fname", label: "First Name", span: "sm:col-span-3" },
  { key: "lname", label: "Last Name", span: "sm:col-span-3" },
  { key: "street", label: "Street Address", span: "sm:col-span-6" },
  { key: "line2", label: "Apartment, Suite or Address Line 2 (Required)", span: "sm:col-span-6" },
  { key: "city", label: "City", span: "sm:col-span-2" },
  { key: "state", label: "State", span: "sm:col-span-2" },
  { key: "zip", label: "ZIP Code", span: "sm:col-span-2" },
  { key: "country", label: "Country", span: "sm:col-span-6" },
];
const numbers = [
  ["Order Number", "ORD-DEMO-1001", "Identifies your purchase with the online store."],
  ["Retailer Tracking Number", "AMZ-100567", "Identifies the parcel being transported to our USA warehouse."],
  ["Surreil Tracking Number", "SRL-TRK-1001", "Identifies your package within the Surreil journey once received."],
];
const journey = [
  ["Pre-alert Submitted", "We have received information about your incoming package."],
  ["Pre-alert Reviewed", "Our team reviews the information you provided."],
  ["Package Received in USA", "We have physically received your package at our USA warehouse."],
  ["Package Measured", "We record the package weight and dimensions."],
  ["Estimated Charges Available", "You can review your estimated shipping charges."],
  ["On the Way to Jamaica", "Your package has been dispatched to Jamaica."],
  ["Jamaica Processing", "Your package is being processed in Jamaica."],
  ["Final Invoice Ready", "Review your confirmed charges and applicable payment options."],
  ["Ready for Collection or Delivery", "Receive your package through an available fulfillment option once requirements are complete."],
];
const readyItems = ["Retailer name", "Retailer tracking number", "Product description", "Actual purchase value & currency", "Purchase invoice or supporting doc", "Shipping preference (where applicable)"];

/* ---------- Small components ---------- */
function Faq({ question, children }: { question: string; children: ReactNode }) {
  return <details className="group rounded-lg border border-[#E2E2E2] bg-white px-3 py-2.5">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-[#0A1F44]">
      {question}<ChevronDown size={15} className="shrink-0 transition group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className={`mt-2 space-y-1 ${muted}`}>{children}</div>
  </details>;
}

function Info2({ title, text, className = soft }: { title: string; text: string; className?: string }) {
  return <div className={className}>
    <strong className="text-[#0A1F44]">{title}</strong>
    <p className={`mt-1 ${muted}`}>{text}</p>
  </div>;
}

function Facts({ items, className }: { items: [string, ReactNode][]; className: string }) {
  return <dl className={`grid gap-3 ${white} ${className}`}>
    {items.map(([label, value]) => <div key={label} className="min-w-0">
      <dt className={`text-xs ${muted}`}>{label}</dt>
      <dd className="mt-0.5 break-words font-medium">{value}</dd>
    </div>)}
  </dl>;
}

function CheckList({ items }: { items: string[] }) {
  return <ul className={`grid gap-1.5 sm:grid-cols-2 ${muted}`}>
    {items.map(item => <li key={item} className="flex items-start gap-1.5"><Check size={15} className="mt-0.5 shrink-0 text-[#15803D]" aria-hidden="true" />{item}</li>)}
  </ul>;
}

function StepPanel({ number, current, title, description, children }: { number: number; current: number; title: string; description: string; children: ReactNode }) {
  return <div className={current === number ? "" : "hidden"}>
    <article id={`step-panel-${number}`} className={`step-panel flex flex-col gap-4 ${panel}`}>
      <div>
        <span className="text-xs font-semibold text-[#A14000]">Step {number} of 6</span>
        <h2 className="mt-0.5 text-lg font-semibold text-[#0A1F44]">{title}</h2>
        <p className={`mt-0.5 ${muted}`}>{description}</p>
      </div>
      {children}
    </article>
  </div>;
}

function StepNav({ back, next, nextLabel, go }: { back: number; next: number; nextLabel: string; go: (n: number) => void }) {
  return <div className="flex flex-col-reverse gap-2 border-t border-[#E2E2E2] pt-3 sm:flex-row sm:justify-between">
    <Button type="button" variant="ghost" className={outline} onClick={() => go(back)}><ArrowLeft size={14} aria-hidden="true" />Back to Step {back}</Button>
    <Button type="button" variant="ghost" className={orange} onClick={() => go(next)}>{nextLabel}<ArrowRight size={15} aria-hidden="true" /></Button>
  </div>;
}

export default function HowToShopPage() {
  const { data: profile, error: profileError } = useApiResource(getCustomerProfile);
  const { data: mailbox, error: mailboxError } = useApiResource(getSmartMailbox);
  const [step, setStep] = useState(1);
  const [modal, setModal] = useState<"address" | "restrictions" | null>(null);
  const [toast, setToast] = useState("");
  const [cart, setCart] = useState(false);
  const [practice, setPractice] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const [valid, setValid] = useState(false);

  if (!profile) return profileError ? <p role="alert">{profileError}</p> : <p role="status">Loading profile...</p>;
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const mailboxId = profile.mailboxId;
  // Warehouse street and ZIP remain unconfigured in this preview.
  if (!mailbox) return mailboxError ? <p role="alert">{mailboxError}</p> : <p role="status">Loading mailbox...</p>;
  const example = { fname: profile.firstName, lname: profile.lastName, street: [mailbox.addressLine1, mailbox.addressLine2].filter(Boolean).join(", "), line2: mailbox.mailboxId, city: mailbox.city, state: mailbox.state, zip: mailbox.postalCode, country: mailbox.country };

  function go(n: number) { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setToast(`${label} copied: ${value}`); }
    catch { setToast("Copy failed. Please copy the value manually."); }
  }
  function fill() { setPractice({ ...example }); setFeedback(""); }
  function clear() { setPractice({}); setFeedback(""); }
  function check() {
    const issues = Object.entries(example).filter(([k, v]) => (practice[k] || "").trim().toLowerCase() !== v.toLowerCase()).map(([k]) => k);
    setValid(!issues.length);
    setFeedback(issues.length ? `Check these fields: ${issues.join(", ")}.` : "Your practice address matches the example. ");
  }

  // copyValue: null means the field is only a placeholder
  const reference: { label: string; value: string; copyValue: string | null; copyLabel?: string; highlight?: boolean }[] = [
    { label: "First Name", value: example.fname, copyValue: example.fname },
    { label: "Last Name", value: example.lname, copyValue: example.lname },
    { label: "Street Address", value: example.street || "Unavailable", copyValue: example.street || null },
    { label: "Apartment, Suite or Address Line 2", value: mailboxId, copyValue: mailboxId, copyLabel: "Mailbox ID", highlight: true },
    { label: "City / State", value: [example.city, example.state].filter(Boolean).join(", "), copyValue: example.city || null, copyLabel: "City" },
    { label: "ZIP Code", value: example.zip || "Unavailable", copyValue: example.zip || null },
    { label: "Country", value: "United States", copyValue: "United States" },
  ];
  const placeholders: Record<string, string> = example;

  return <>
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 pb-24 text-[13px] leading-5 text-[#1A1C1C] sm:p-5 lg:pb-6">

      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">Your guide to shopping in the USA</h1>
          <p className={`mt-0.5 ${muted}`}>Follow these simple steps to shop from USA online stores and receive your packages in Jamaica.</p>
        </div>
        <Button id="open-address-modal-btn" type="button" variant="ghost" className={`${outline} shrink-0 self-start`} onClick={() => setModal("address")}>
          <Mailbox size={16} aria-hidden="true" />View My USA Address
        </Button>
      </header>

      {toast && <div id="copy-toast-banner" role="status" aria-live="polite" className="flex items-center justify-between gap-2 rounded-lg border border-[#15803D] bg-[#DCFCE7] py-1 pl-3 pr-1 text-[#14532D]">
        <div className="flex min-w-0 items-center gap-2">
          <CheckCircle size={16} className="shrink-0" aria-hidden="true" />
          <span id="copy-toast-text" className="break-words font-medium">{toast}</span>
        </div>
        <Button id="close-toast-btn" type="button" variant="ghost" className={btn} onClick={() => setToast("")}>Dismiss</Button>
      </div>}

      {/* Stepper */}
      <section className={panel} aria-label="Shopping Journey Steps">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>Shopping Guide Steps</span>
          <span id="step-indicator-label" className="text-xs font-semibold tabular-nums text-[#0A1F44]">Step {step} of 6</span>
        </div>
        <div aria-hidden="true" className="my-3 h-1.5 overflow-hidden rounded-full bg-[#EEEEEE]">
          <div className="h-full rounded-full bg-[#FF6A00] transition-all" style={{ width: `${(step / 6) * 100}%` }} />
        </div>
        <nav className="hidden grid-cols-6 gap-2 md:grid" aria-label="Guide Steps">
          {stepTitles.map((title, i) => {
            const n = i + 1;
            return <button key={title} type="button" onClick={() => go(n)} aria-current={step === n ? "step" : undefined} className={`step-nav-btn flex flex-col items-center gap-1.5 rounded-lg border p-2 text-center transition ${step === n ? "border-[#0A1F44] bg-[#EDF0FF]" : "border-transparent hover:bg-[#F8F8F8]"}`}>
              <span className={`step-num flex size-7 items-center justify-center rounded-full text-xs font-semibold ${step === n ? "bg-[#0A1F44] text-white" : n < step ? "bg-[#DCFCE7] text-[#14532D]" : "border border-[#E2E2E2] bg-white text-[#5D5F5F]"}`}>
                {n < step ? <Check size={14} /> : n}
              </span>
              <span className="text-[11px] font-semibold leading-4 text-[#0A1F44]">{title}</span>
            </button>;
          })}
        </nav>
        <div className="md:hidden">
          <label className="sr-only" htmlFor="mobile-step-select">Select guide step</label>
          <select id="mobile-step-select" value={step} onChange={e => go(Number(e.target.value))} className="min-h-10 w-full rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] px-3 font-medium text-[#0A1F44]">
            {stepTitles.map((title, i) => <option key={title} value={i + 1}>{i + 1}. {title}</option>)}
          </select>
        </div>
      </section>

      {/* Mobile quick access */}
      <details className="rounded-xl border border-[#E2E2E2] bg-white px-3 py-2 lg:hidden">
        <summary className="flex min-h-9 cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-[#0A1F44]">
          <span>Quick Mailbox &amp; Support</span>
          <span className="font-mono text-xs text-[#A14000]">{mailboxId}</span>
        </summary>
        <div className="mt-2 flex flex-col gap-3 border-t border-[#E2E2E2] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0A1F44]">{fullName}</p>
              <p className={`break-all font-mono text-xs ${muted}`}>{mailboxId}</p>
            </div>
            <Button type="button" variant="ghost" className={`copy-btn ${orange}`} onClick={() => copy(mailboxId, "Mailbox ID")}>Copy ID</Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link className={`${outline} ${linkBox} text-center`} href="/customer/pre-alerts/create">Create Pre-alert</Link>
            <Link className={`${outline} ${linkBox} text-center`} href="/customer/calculator">Shipping Calculator</Link>
          </div>
        </div>
      </details>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">

          {/* Step 1 */}
          <StepPanel number={1} current={step} title="Get your USA shipping address" description="Before shopping, make sure you have your assigned Surreil USA shipping address and unique mailbox ID.">
            <div className="flex flex-col gap-3 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#17366E] p-4 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF6A00]"><Package size={18} aria-hidden="true" />Smart Mailbox</span>
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-xs font-semibold text-[#14532D]">Active</span>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-white/15 bg-white/10 p-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <span className="text-xs text-gray-300">Unique Mailbox ID</span>
                  <p className="break-all font-mono text-xl font-bold tracking-wide">{mailboxId}</p>
                </div>
                <Button type="button" variant="ghost" className={`copy-btn ${orange}`} onClick={() => copy(mailboxId, "Mailbox ID")}><Copy size={14} aria-hidden="true" />Copy Mailbox ID</Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div><span className="text-xs text-gray-300">Customer Name</span><p className="font-semibold">{fullName}</p></div>
                <div><span className="text-xs text-gray-300">Assigned Warehouse</span><p className="font-semibold">Florida, United States</p></div>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg bg-[#F5F7FB] p-3">
              <Info size={16} className="mt-0.5 shrink-0 text-[#0A1F44]" aria-hidden="true" />
              <p className={muted}>Your mailbox ID helps us identify your packages when they arrive at our warehouse.</p>
            </div>
            <div className="flex flex-col gap-2 border-t border-[#E2E2E2] pt-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button id="step1-view-address-btn" type="button" variant="ghost" className={outline} onClick={() => setModal("address")}>View Full Shipping Address</Button>
              <Button type="button" variant="ghost" className={outline} disabled={!example.street || !example.city || !example.state || !example.zip} onClick={() => void copy([mailbox.recipient, example.street, example.line2, [example.city, example.state, example.zip].join(" "), example.country].join("\n"), "Complete address")}>Copy Complete Address</Button>
              <Button type="button" variant="ghost" className={`${orange} sm:ml-auto`} onClick={() => go(2)}>Continue to Choosing a Store<ArrowRight size={15} aria-hidden="true" /></Button>
            </div>
          </StepPanel>

          {/* Step 2 */}
          <StepPanel number={2} current={step} title="Shop from your favorite USA stores" description="Choose the products you want to buy and place your order directly with the retailer.">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stores.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`${white} flex items-center justify-between gap-1 font-semibold text-[#0A1F44] transition hover:border-[#FF6A00]`}>
                {name}<ExternalLink size={14} className={muted} aria-hidden="true" />
              </a>)}
              <div className={`${soft} !p-3 ${muted}`}>Other USA stores</div>
            </div>

            <div className={`flex flex-col gap-3 ${soft}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={tag}>Instructional Example</span>
                <span className={muted}>Generic Online Store</span>
              </div>
              <div className={`flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${white}`}>
                <div className="flex items-center gap-3">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-[#F5F7FB] text-[#0A1F44]"><Footprints size={26} aria-hidden="true" /></span>
                  <div>
                    <h3 className={subheading}>Men's Running Shoes</h3>
                    <p className="font-mono font-semibold">USD 80.00</p>
                    <div className={`flex items-center gap-1 ${muted}`}>
                      <label htmlFor="demo-qty">Quantity:</label>
                      <select id="demo-qty" className="rounded border border-[#E2E2E2] bg-[#F8F8F8] px-2 py-0.5"><option value="1">1</option><option value="2">2</option></select>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button id="demo-add-cart-btn" type="button" variant="ghost" className={outline} onClick={() => setCart(true)}>Add to Cart</Button>
                  <Button type="button" variant="ghost" className={navy} onClick={() => go(3)}>Proceed to Checkout</Button>
                </div>
              </div>
              {cart && <p id="demo-cart-status" className="text-[#15803D]">Example item added to demo cart. Next, practice entering your Surreil shipping address.</p>}
              <Button id="open-restrictions-btn" type="button" variant="ghost" className={`${btn} self-start px-0 text-[#A14000] hover:underline`} onClick={() => setModal("restrictions")}>
                <ShieldCheck size={15} aria-hidden="true" />Check shipping restrictions before purchasing
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className={subheading}>Who receives your payment?</h3>
              <p className={muted}>You pay the online store for the products you purchase. Surreil Logistics charges separately for forwarding your packages and other applicable services.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Info2 title="Paid to Online Store" text="Retailer purchase payment (product price & US store tax/shipping)." />
                <Info2 title="Paid Separately to Surreil" text="Surreil shipping charges, applicable customs & approved charges, and optional home delivery." />
              </div>
            </div>
            <StepNav back={1} next={3} nextLabel="Continue to Entering Shipping Details" go={go} />
          </StepPanel>

          {/* Step 3 */}
          <StepPanel number={3} current={step} title="Use your Surreil address at checkout" description="When the online store asks for your shipping address, enter your assigned USA shipping details.">
            <div className="grid items-start gap-3 xl:grid-cols-2">
              <div className={`flex flex-col gap-2 ${soft}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className={subheading}>Your Surreil USA Shipping Address</h3>
                  <span className={tag}>Reference</span>
                </div>
                <div className="divide-y divide-[#EEEEEE] overflow-hidden rounded-lg border border-[#E2E2E2] bg-white">
                  {reference.map(row => <div key={row.label} className={`flex items-center justify-between gap-2 px-3 py-2 ${row.highlight ? "border-l-4 border-l-[#FF6A00] bg-[#FFF7F1]" : ""}`}>
                    <div className="min-w-0">
                      <span className={`text-xs font-semibold ${row.highlight ? "text-[#A14000]" : muted}`}>{row.label}</span>
                      <p className={`break-words ${row.highlight ? "font-mono font-bold text-[#0A1F44]" : ""}`}>{row.value}</p>
                    </div>
                    {row.copyValue === null
                      ? <span className={`text-xs font-semibold ${muted}`}>Placeholder</span>
                      : <Button type="button" variant="ghost" className={`copy-btn shrink-0 !min-h-8 ${row.highlight ? orange : outline}`} onClick={() => copy(row.copyValue as string, row.copyLabel ?? row.label)}>Copy</Button>}
                  </div>)}
                </div>
              </div>

              <div className={`flex flex-col gap-2 ${white} sm:p-4`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className={subheading}>Generic Online Store Form</h3>
                  <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#78350F]">Practice Only</span>
                </div>
                <p className={muted}>Practice checkout — no purchase will be made.</p>
                <form id="practice-address-form" onSubmit={e => e.preventDefault()} className="grid grid-cols-1 gap-2 sm:grid-cols-6">
                  {practiceFields.map(f => <div key={f.key} className={`min-w-0 ${f.span}`}>
                    <label htmlFor={`prac-${f.key}`} className={`text-xs font-semibold ${f.key === "line2" ? "text-[#A14000]" : ""}`}>{f.label}</label>
                    <Input id={`prac-${f.key}`} type="text" placeholder={placeholders[f.key]} value={practice[f.key] || ""} onChange={e => setPractice(p => ({ ...p, [f.key]: e.target.value }))} className={`mt-1 h-9 w-full rounded-lg text-[13px] ${f.key === "line2" ? "border-[#FF6A00] bg-[#FFF7F1] font-mono" : "border-[#E2E2E2] bg-[#F8F8F8]"}`} />
                  </div>)}
                  {feedback && <div id="practice-feedback" className={`rounded-lg border p-2 sm:col-span-6 ${valid ? "border-green-300 bg-green-50 text-green-800" : "border-red-300 bg-red-50 text-red-800"}`}>{feedback}</div>}
                  <div className="flex flex-wrap gap-2 pt-1 sm:col-span-6">
                    <Button id="prac-fill-btn" type="button" variant="ghost" className={outline} onClick={fill}>Fill Example</Button>
                    <Button id="prac-clear-btn" type="button" variant="ghost" className={outline} onClick={clear}>Clear Form</Button>
                    <Button id="prac-check-btn" type="button" variant="ghost" className={`${navy} ml-auto`} onClick={check}>Check My Address</Button>
                  </div>
                </form>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Info2 title="Shipping Address" text="Where your online purchase will be delivered. Use your assigned Surreil USA shipping address." />
              <Info2 title="Billing Address" text="The address associated with your payment method. Follow your retailer and payment provider's requirements." />
            </div>

            <div className={`flex flex-col gap-2 ${white}`}>
              <strong className="text-[#0A1F44]">Pre-checkout Checklist</strong>
              <CheckList items={["Correct recipient name", "Correct warehouse street address", `Unique mailbox ID (${mailboxId}) included`, "Correct city, state, and ZIP code"]} />
              <Faq question="What if my retailer does not have an Address Line 2 field?">
                <p>Contact Surreil customer support for the approved alternative address format before placing your order. Never omit your mailbox ID.</p>
              </Faq>
            </div>
            <StepNav back={2} next={4} nextLabel="Continue to Placing Your Order" go={go} />
          </StepPanel>

          {/* Step 4 */}
          <StepPanel number={4} current={step} title="Place your order and save your receipt" description="Review your products, shipping address, and payment details before completing your purchase with the retailer.">
            <div className={`flex flex-col gap-3 ${soft}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`flex items-center gap-1.5 ${subheading}`}><CheckCircle size={17} className="text-[#15803D]" aria-hidden="true" />Order confirmed</span>
                <span className={tag}>Example Order Confirmation</span>
              </div>
              <Facts className="grid-cols-2 sm:grid-cols-3" items={[
                ["Order Number", <span className="font-mono">ORD-DEMO-1001</span>],
                ["Retailer", "Amazon"],
                ["Product", "Men's Running Shoes (Qty: 1)"],
                ["Purchase Amount", <span className="font-mono">USD 80.00</span>],
                ["Shipping Destination", "Assigned Surreil USA warehouse"],
                ["Order Status", <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#78350F]">Processing</span>],
              ]} />
              <p className={muted}>An order confirmation means the retailer has accepted your purchase. It does not necessarily mean your package has been shipped yet.</p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className={subheading}>Order Number vs. Tracking Number</h3>
              <div className="grid gap-2 md:grid-cols-3">
                {numbers.map(([title, value, text]) => <div key={title} className={`flex flex-col gap-1 ${soft}`}>
                  <span className="text-xs font-semibold text-[#0A1F44]">{title}</span>
                  <span className="font-mono text-xs font-semibold text-[#A14000]">{value}</span>
                  <p className={muted}>{text}</p>
                </div>)}
              </div>
            </div>
            <StepNav back={3} next={5} nextLabel="Continue to Tracking & Invoice" go={go} />
          </StepPanel>

          {/* Step 5 */}
          <StepPanel number={5} current={step} title="Find your tracking number" description="Once the retailer ships your order, you will usually receive a shipment confirmation containing tracking information.">
            <div className={`flex flex-col gap-3 ${soft}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={subheading}>Subject: Your order has shipped</span>
                <span className={tag}>Instructional Example</span>
              </div>
              <Facts className="grid-cols-2 sm:grid-cols-4" items={[
                ["Product", "Men's Running Shoes"],
                ["Order Number", <span className="font-mono">ORD-DEMO-1001</span>],
                ["Carrier", "UPS"],
                ["Shipment Status", <span className="text-[#15803D]">Shipped</span>],
              ]} />
              <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#FF6A00] bg-[#FFF7F1] p-3 sm:flex-row sm:items-center">
                <div>
                  <span className="text-xs font-semibold text-[#A14000]">Tracking Number</span>
                  <p className="font-mono font-bold text-[#0A1F44]">AMZ-100567</p>
                </div>
                <Button type="button" variant="ghost" className={`copy-btn ${orange}`} onClick={() => copy("AMZ-100567", "Example Tracking Number")}>Copy Example Tracking Number</Button>
              </div>
              <p className={muted}>Where to find tracking: retailer shipment confirmation email, order history, order details page, or carrier tracking details.</p>
              <Faq question="My order has not shipped yet">
                <p>Wait for the retailer to provide shipment details. You can return to this guide once your tracking number becomes available.</p>
              </Faq>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#E2E2E2] pt-4">
              <h3 className={subheading}>Save your purchase invoice</h3>
              <p className={muted}>Your purchase invoice helps us understand what you bought and its declared purchase value.</p>
              <div className={`flex flex-col gap-3 ${soft}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0A1F44]">amazon-invoice.pdf</span>
                  <span className={tag}>Example Document</span>
                </div>
                <Facts className="grid-cols-2 sm:grid-cols-4" items={[
                  ["Retailer", "Amazon"],
                  ["Order", <span className="font-mono">ORD-DEMO-1001</span>],
                  ["Item", "Running Shoes (1)"],
                  ["Value", <span className="font-mono">USD 80.00</span>],
                ]} />
                <CheckList items={["Product description is visible", "Purchase amount is visible", "Retailer information is visible", "Document is readable"]} />
              </div>
              <Faq question="What if my order arrives in multiple packages?">
                <p>One order may be split into multiple shipments. Submit a separate pre-alert for each tracked package without duplicating the total order value.</p>
                <p className="break-words font-mono text-xs text-[#0A1F44]">Order ORD-DEMO-1001 → Shipment A: AMZ-100567 (Shoes) | Shipment B: AMZ-100568 (T-shirt)</p>
              </Faq>
            </div>
            <StepNav back={4} next={6} nextLabel="Continue to Submitting a Pre-alert" go={go} />
          </StepPanel>

          {/* Step 6 */}
          <StepPanel number={6} current={step} title="Tell us your package is coming" description="Submit a pre-alert so our USA warehouse team knows what to expect. A pre-alert is information about a package that is on its way to our USA warehouse.">
            <div className={`flex flex-col gap-3 ${soft}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={subheading}>Example Pre-alert Summary</span>
                <span className={tag}>Demo Data</span>
              </div>
              <Facts className="grid-cols-2 sm:grid-cols-3" items={[
                ["Retailer", "Amazon"],
                ["Product Description", "Men's Running Shoes"],
                ["Tracking Number", <span className="font-mono text-[#0A1F44]">AMZ-100567</span>],
                ["Carrier", "UPS"],
                ["Purchase Value", <span className="font-mono">USD 80.00</span>],
                ["Purchase Invoice", <span className="break-all font-mono">amazon-invoice.pdf</span>],
                ["Shipping Preference", "Air (subject to service eligibility)"],
              ]} />
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link className={`${orange} ${linkBox}`} href="/customer/pre-alerts/create">Create My Pre-alert</Link>
                <Link className={`${outline} ${linkBox}`} href="/customer/pre-alerts">View My Existing Pre-alerts</Link>
              </div>
            </div>

            <div className={`flex flex-col gap-2 ${white}`}>
              <h3 className={subheading}>Have these details ready</h3>
              <p className={muted}>For your preparation only before opening the pre-alert form:</p>
              <div className="grid gap-1 sm:grid-cols-2">
                {readyItems.map(item => <label key={item} className="flex min-h-8 cursor-pointer items-center gap-2">
                  <input type="checkbox" className="size-4 shrink-0 accent-[#0A1F44]" />{item}
                </label>)}
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#E2E2E2] pt-4">
              <h3 className={subheading}>What happens after I submit a pre-alert?</h3>
              <p className={muted}>Educational overview of your package journey from USA warehouse arrival to Jamaica fulfillment:</p>
              <ol className="mt-1">
                {journey.map(([title, text], i) => <li key={title} className="relative flex gap-3 pb-3 last:pb-0">
                  {i < journey.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-3 top-6 w-px bg-[#E2E2E2]" />}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EDF0FF] text-xs font-semibold text-[#0A1F44]">{i + 1}</span>
                  <p className={muted}><strong className="text-[#0A1F44]">{title}</strong> — {text}</p>
                </li>)}
              </ol>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { title: "Air Freight", Icon: Plane, text: "Generally faster shipping option, suitable for eligible time-sensitive shipments. Charges depend on applicable rates and measurements." },
                { title: "Sea Freight", Icon: Ship, text: "Generally more economical for eligible larger or heavier shipments. Charges depend on applicable rates and package characteristics." },
              ].map(({ title, Icon, text }) => <div key={title} className={`flex flex-col gap-1.5 ${soft}`}>
                <span className={`flex items-center gap-2 ${subheading}`}><Icon size={17} aria-hidden="true" />{title}</span>
                <p className={muted}>{text}</p>
              </div>)}
            </div>
            <Link className={`${outline} ${linkBox} self-start`} href="/customer/calculator"><Calculator size={15} aria-hidden="true" />Compare Shipping Costs</Link>
            <div className="grid gap-3 sm:grid-cols-2">
              <Info2 className={white} title="Estimated Charges" text="Available after applicable package information and measurements have been recorded." />
              <Info2 className={white} title="Final Invoice" text="Contains confirmed charges issued through the approved billing process, which may differ from an estimate due to customs, handling, or freight." />
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-[#EDF0FF] p-4">
              <div>
                <h3 className="text-base font-semibold text-[#0A1F44]">You're ready to place your first order</h3>
                <p className="text-[#041A3F]">You now know how to use your USA address, find your tracking number, and submit a pre-alert.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Link className={`${orange} ${linkBox}`} href="/customer/mailbox">View &amp; Copy My USA Address</Link>
                <Link className={`${navy} ${linkBox}`} href="/customer/pre-alerts/create">Create Pre-alert</Link>
                <Link className={`${outline} ${linkBox}`} href="/customer/dashboard">Return to Dashboard</Link>
              </div>
            </div>
          </StepPanel>

          {/* FAQ */}
          <section id="faq-section" className={`${panel} flex scroll-mt-20 flex-col gap-2`}>
            <h2 className="mb-1 text-[15px] font-semibold text-[#0A1F44]">Frequently Asked Questions</h2>
            {[
              ["Can I shop from Amazon using my Surreil address?", "Yes, you can enter your assigned Surreil USA shipping address and mailbox ID at checkout on Amazon and other USA online stores."],
              ["Where do I enter my mailbox ID?", `Enter your mailbox ID (${mailboxId}) in the Address Line 2, Apartment, Suite, or Unit field.`],
              ["What if the store does not have an Address Line 2 field?", "Contact Surreil customer support for the approved alternative format before completing your order."],
              ["What if my order has not shipped?", "Wait until the retailer provides a tracking number before submitting your pre-alert."],
              ["Where can I find my purchase invoice?", "Check your retailer order history, order details page, or purchase confirmation email for a downloadable invoice."],
              ["Is my order number the same as my tracking number?", "No. Your order number identifies your store purchase, while the tracking number identifies the parcel being shipped to our USA warehouse."],
              ["What if my order is shipped in multiple packages?", "Submit a separate pre-alert for each separately tracked shipment without duplicating the full order value."],
              ["When should I submit a pre-alert?", "Submit a pre-alert as soon as the retailer ships your order and provides a tracking number."],
              ["Can I choose Air or Sea shipping?", "Yes, you can select your preferred shipping method when creating a pre-alert, subject to service eligibility and operational rules."],
              ["When will I know my shipping charges?", "Estimated charges appear after your package is received and measured in the USA; your final invoice is issued once processing is complete."],
            ].map(([question, answer]) => <Faq key={question} question={question}><p>{answer}</p></Faq>)}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="sticky top-20 hidden flex-col gap-3 lg:col-span-4 lg:flex" aria-label="Contextual Assistance">
          <div className={`${panel} flex flex-col gap-2`}>
            <h2 className={subheading}>Your Smart Mailbox</h2>
            <div className="rounded-lg bg-[#F5F7FB] p-3">
              <p>{fullName}</p>
              <p className="break-all font-mono font-semibold text-[#0A1F44]">{mailboxId}</p>
              <Button type="button" variant="ghost" className={`copy-btn mt-2 w-full ${orange}`} onClick={() => copy(mailboxId, "Mailbox ID")}><Copy size={14} aria-hidden="true" />Copy ID</Button>
            </div>
            <Link className="text-xs font-semibold text-[#0A1F44] hover:underline" href="/customer/mailbox">View USA Address</Link>
          </div>
          <div className={`${panel} flex flex-col gap-1.5`}>
            <h2 className={subheading}>Quick Actions</h2>
            {[["Create Pre-alert", "/customer/pre-alerts/create"], ["Shipping Calculator", "/customer/calculator"], ["My Packages", "/customer/packages"]].map(([label, to]) => <Link key={to} href={to} className="flex items-center justify-between rounded-lg border border-[#E2E2E2] px-3 py-2 text-xs font-semibold text-[#0A1F44] transition hover:border-[#FF6A00]">
              {label}<ChevronRight size={15} aria-hidden="true" />
            </Link>)}
          </div>
          <div className={`${panel} flex flex-col items-start gap-1.5`}>
            <h2 className={subheading}>Need Assistance?</h2>
            <button id="aside-policies-btn" type="button" className={`text-xs font-semibold hover:text-[#0A1F44] ${muted}`} onClick={() => setModal("restrictions")}>Shipping policies</button>
            <a className={`text-xs font-semibold hover:text-[#0A1F44] ${muted}`} href="#faq-section">Frequently asked questions</a>
            <Link className="text-xs font-semibold text-[#A14000] hover:underline" href="/customer/support">Contact Support</Link>
          </div>
        </aside>
      </div>
    </div>

    <Dialog open={modal !== null} onOpenChange={open => { if (!open) setModal(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl bg-white text-[#0A1F44] sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{modal === "address" ? "Your USA Shipping Address" : "Shipping Restrictions"}</DialogTitle>
          <DialogDescription>{modal === "address" ? "Demo address — warehouse street and ZIP are not configured." : "Certain items may be restricted by airline safety, customs regulations, or carrier rules. Always review approved Surreil shipping policies or contact support before purchasing regulated goods."}</DialogDescription>
        </DialogHeader>
        {modal === "address" ? <>
          <div className="divide-y rounded-lg border text-[13px]">
            {[["Name", fullName], ["Street", example.street], ["Address Line 2", example.line2], ["City / State", [example.city, example.state].filter(Boolean).join(", ")], ["ZIP", example.zip], ["Country", example.country]].map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-2 px-3 py-2">
              <span className={muted}>{label}</span><strong className="break-all text-right">{value}</strong>
            </div>)}
          </div>
          <Button className={orange} onClick={() => copy(example.line2, "Mailbox ID")}>Copy Mailbox ID</Button>
          {toast && <p role="status" className="text-xs">{toast}</p>}
        </> : <Link href="/customer/support" className="underline">Contact Support</Link>}
        <Button variant="outline" onClick={() => setModal(null)}>{modal === "address" ? "Close" : "Got It"}</Button>
      </DialogContent>
    </Dialog>
  </>;
}