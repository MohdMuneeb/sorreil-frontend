"use client";

import { useState } from "react";
import { useApiResource } from "@/hooks/useApiResource";
import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/portal-ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/portal-ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { getCustomerProfile, getSmartMailbox } from "@/api/customerProfile.api";
import { jsPDF } from "jspdf";
import { ChevronDown, CircleAlert, CircleCheck, CloudOff, Copy, Download, Hourglass, House, Info, Package, Printer, QrCode, Warehouse } from "lucide-react";

type MailboxState = "active" | "pending" | "unavailable";
type Modal = "qr" | "download" | "copied" | null;

const panel = "rounded-xl border border-[#E2E2E2] bg-white p-4 shadow-sm sm:p-5";
const heading = "text-[15px] font-semibold text-[#0A1F44]";
const muted = "text-[13px] leading-5 text-[#5D5F5F]";
const mono = 'font-["Red_Hat_Mono",monospace]';
const orangeButton = "bg-[#FF6A00] font-semibold text-[#0A1F44] hover:bg-[#E05E00] hover:text-[#0A1F44]";
const linkButton = "inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-[13px] font-semibold";

export default function SmartMailboxPage() {
  const { data: loadedProfile, error: profileError } = useApiResource(getCustomerProfile);
  const { data: loadedMailbox, error: mailboxError } = useApiResource(getSmartMailbox);
  const state: MailboxState = mailboxError ? "unavailable" : loadedMailbox?.addressLine1 && loadedMailbox.city && loadedMailbox.state && loadedMailbox.postalCode ? "active" : "pending";
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  const statusLabel = state === "active" ? "Active" : state === "pending" ? "Pending Activation" : "Unavailable";
  const statusClass = state === "active" ? "bg-[#DCFCE7] text-[#14532D]" : state === "pending" ? "bg-[#FEF3C7] text-[#78350F]" : "bg-[#FFDAD6] text-[#410002]";

  if (!loadedProfile) return profileError ? <p role="alert">{profileError}</p> : <p role="status">Loading profile...</p>;
  const profile = loadedProfile;
  if (!loadedMailbox) return mailboxError ? <p role="alert">{mailboxError}</p> : <p role="status">Loading mailbox...</p>;
  const mailbox = loadedMailbox;
  const fullName = mailbox.recipient;
  const locality = [mailbox.city, mailbox.state].filter(Boolean).join(", ");
  const street = [mailbox.addressLine1, mailbox.addressLine2].filter(Boolean).join(", ");
  const completeAddress = [fullName, street, mailbox.mailboxId, locality + " " + mailbox.postalCode, mailbox.country].join("\n");

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setToast({ message: `${label} copied to clipboard.` });
      return true;
    } catch {
      setToast({ message: "Clipboard access failed. Please copy manually.", error: true });
      return false;
    }
  }

  async function copyComplete() {
    if (state !== "active") {
      setToast({ message: "Warehouse street and ZIP must be configured before copying the complete address.", error: true });
      return;
    }
    if (await copy(completeAddress, "Complete address"))
      setModal("copied");
  }

  function downloadCard() {
    const pdf = new jsPDF({ unit: "mm", format: [100, 65] });
    pdf.setFillColor(10, 31, 68);
    pdf.rect(0, 0, 100, 65, "F");
    pdf.setTextColor(255, 106, 0);
    pdf.setFontSize(11);
    pdf.text("SURREIL LOGISTICS", 8, 12);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text(mailbox.mailboxId, 8, 25);
    pdf.setFontSize(11);
    pdf.text(fullName, 8, 34, { maxWidth: 84 });
    pdf.setFontSize(9);
    pdf.text("Always include your mailbox ID in Address Line 2.", 8, 45, { maxWidth: 84 });
    if (mailbox.demo) pdf.text("DEMO ADDRESS - DO NOT SHIP", 18, 12);
    pdf.save(`Surreil-Smart-Mailbox-${mailbox.mailboxId}.pdf`);
    setModal(null);
  }

  // value: shown on screen, copyValue: copied to clipboard (null = not configured)
  const addressRows: { label: string; value: string; copyValue: string | null; copyLabel?: string; highlight?: boolean; code?: boolean; title?: string }[] = [
    { label: "First Name", value: profile.firstName, copyValue: profile.firstName },
    { label: "Last Name", value: profile.lastName, copyValue: profile.lastName },
    { label: "Address Line 1", value: street || "Warehouse street not configured", copyValue: street || null, code: true, title: "Requires configured street address" },
    { label: "Address Line 2 / Apartment / Suite", value: mailbox.mailboxId, copyValue: mailbox.mailboxId, copyLabel: "Address Line 2 (Mailbox ID)", highlight: true, code: true },
    { label: "City", value: mailbox.city || "Unavailable", copyValue: mailbox.city || null },
    { label: "State", value: mailbox.state || "Unavailable", copyValue: mailbox.state || null },
    { label: "ZIP Code", value: mailbox.postalCode || "ZIP not configured", copyValue: mailbox.postalCode || null, code: true },
    { label: "Country", value: mailbox.country, copyValue: mailbox.country },
  ];

  const cardDetails = [
    { label: "Customer Name", value: fullName },
    { label: "Account Type", value: profile.accountType },
    { label: "Customer ID", value: profile.customerId, code: true },
    { label: "USA Warehouse", value: [locality, mailbox.country].filter(Boolean).join(", ") },
  ];

  const mapping = [
    { surreil: "First & Last Name", store: "Full Name", value: fullName },
    { surreil: "Address Line 1", store: "Street Address", value: street || "Unavailable" },
    { surreil: "Mailbox Field", store: "Apt / Suite / Unit", value: mailbox.mailboxId, highlight: true },
    { surreil: "City / State / Country", store: "City, State, Country", value: [locality, mailbox.country].filter(Boolean).join(", ") },
  ];

  const faqs = [
    { question: "What is my Smart Mailbox ID?", answer: `Your Smart Mailbox ID (${mailbox.mailboxId}) identifies your packages when they arrive at our Florida warehouse.` },
    { question: "Where should I enter my mailbox ID?", answer: `Enter ${mailbox.mailboxId} in the Address Line 2, Apartment, Suite, or Unit field at checkout.` },
    { question: "When should I submit a pre-alert?", answer: "Submit a pre-alert after your online store ships your order and provides a tracking number." },
  ];

  return (
    <>
      <main className="mx-auto flex w-full min-w-0 max-w-[1120px] flex-1 flex-col gap-4 p-4 pb-24 sm:p-5 lg:pb-6">
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">My Smart Mailbox</h1>
            <span id="header-status-badge" className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
          </div>
          <p className={`mt-0.5 ${muted}`}>{mailbox.demo ? "Fictional Florida warehouse for demonstration only. Do not send shipments to this address." : "Your personal USA shipping address, ready whenever you shop online."}</p>
        </header>

        {toast && (
          <div id="copy-toast-banner" role="status" aria-live="polite" className={`flex items-center justify-between gap-2 rounded-lg border py-1.5 pl-3 pr-1.5 ${toast.error ? "border-[#BA1A1A] bg-[#FFDAD6] text-[#410002]" : "border-[#15803D] bg-[#DCFCE7] text-[#14532D]"}`}>
            <div className="flex min-w-0 items-center gap-2">
              {toast.error ? <CircleAlert className="size-4 shrink-0" aria-hidden="true" /> : <CircleCheck className="size-4 shrink-0" aria-hidden="true" />}
              <span id="copy-toast-text" className="text-[13px] font-medium">{toast.message}</span>
            </div>
            <Button id="close-toast-btn" type="button" variant="ghost" className="h-8 shrink-0 text-xs" onClick={() => setToast(null)}>Dismiss</Button>
          </div>
        )}

        {state === "pending" && (
          <StatusPanel
            icon={<Hourglass className="size-6" aria-hidden="true" />}
            tone="bg-[#FEF3C7] text-[#78350F]"
            title="Your Smart Mailbox is being set up"
            text="Your USA shipping address will be available once the required account setup is complete."
          >
            <Link href="/verify-email" className={`${linkButton} ${orangeButton}`}>Verify Email</Link>
            <Link href="/support" className={`${linkButton} border border-[#E2E2E2] text-[#0A1F44]`}>Contact Support</Link>
          </StatusPanel>
        )}

        {state === "unavailable" && (
          <StatusPanel
            icon={<CloudOff className="size-6" aria-hidden="true" />}
            tone="bg-[#FFDAD6] text-[#410002]"
            title="Your shipping address is temporarily unavailable"
            text="Please try again or contact our support team before placing an online order."
          >
            <Link href="/support" className={`${linkButton} bg-[#0A1F44] text-white`}>Contact Support</Link>
          </StatusPanel>
        )}

        {state === "active" && (
          <>
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              {/* Mailbox card and card actions */}
              <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
                <section className="flex flex-col gap-4 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#17366E] p-4 text-white shadow-sm sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#FF6A00] text-[#0A1F44]"><Package size={16} aria-hidden="true" /></span>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#FF6A00]">Smart Mailbox</span>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-xs font-semibold text-[#14532D]">Active</span>
                  </div>

                  <div className="rounded-lg border border-white/15 bg-white/10 p-3">
                    <p className="text-xs text-gray-300">Unique Mailbox ID</p>
                    <p className={`${mono} mt-1 break-all text-xl font-bold tracking-wide`}>{mailbox.mailboxId}</p>
                    <Button type="button" className={`copy-btn mt-3 h-9 w-full gap-1.5 rounded-lg text-[13px] ${orangeButton}`} onClick={() => void copy(mailbox.mailboxId, "Mailbox ID")}>
                      <Copy className="size-4" aria-hidden="true" />Copy ID
                    </Button>
                  </div>

                  <dl className="grid grid-cols-2 gap-3">
                    {cardDetails.map(item => (
                      <div key={item.label} className="min-w-0">
                        <dt className="text-xs text-gray-300">{item.label}</dt>
                        <dd className={`mt-0.5 break-words font-semibold ${item.code ? `${mono} break-all text-[11px]` : "text-[13px]"}`}>{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <div className="grid grid-cols-3 gap-2">
                  <ActionButton id="open-qr-dialog-btn" icon={<QrCode className="size-4" aria-hidden="true" />} label="QR Code" onClick={() => setModal("qr")} />
                  <ActionButton id="open-download-dialog-btn" icon={<Download className="size-4" aria-hidden="true" />} label="Save Card" onClick={() => setModal("download")} />
                  <ActionButton icon={<Printer className="size-4" aria-hidden="true" />} label="Print" onClick={() => window.print()} />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <AddressNote icon={<Warehouse className="size-4" aria-hidden="true" />} title="Your USA Shipping Address" text="Use this address when placing orders at USA online stores." />
                  <AddressNote icon={<House className="size-4" aria-hidden="true" />} title="Your Jamaica Home Address" text="Use this address when requesting home delivery in Jamaica." />
                </div>
              </div>

              {/* Shipping address */}
              <section className={`${panel} min-w-0 lg:col-span-7`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className={heading}>Your USA Shipping Address</h2>
                  <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-xs font-semibold text-[#0A1F44]">US Warehouse</span>
                </div>
                <p className={`mt-1 ${muted}`}>Copy these details and use them as your shipping address when shopping online.</p>

                <div className="mt-3 divide-y divide-[#EEEEEE] overflow-hidden rounded-lg border border-[#E2E2E2]">
                  {addressRows.map(row => (
                    <div key={row.label} className={`flex items-center justify-between gap-3 px-3 py-2 ${row.highlight ? "border-l-4 border-l-[#FF6A00] bg-[#FFF7F1] py-3" : ""}`}>
                      <div className={`min-w-0 flex-1 ${row.highlight ? "" : "sm:grid sm:grid-cols-[110px_minmax(0,1fr)] sm:items-center sm:gap-2"}`}>
                        <span className={`flex items-center gap-1 text-xs font-semibold ${row.highlight ? "text-[#A14000]" : "text-[#5D5F5F]"}`}>
                          {row.label}
                          {row.highlight && <Info className="size-3.5 shrink-0" aria-hidden="true" />}
                        </span>
                        <p className={`break-words ${row.code ? mono : ""} ${row.highlight ? "mt-0.5 text-[15px] font-bold text-[#0A1F44]" : "text-[13px]"} ${row.copyValue === null ? "text-[#8A8C8C]" : ""}`}>{row.value}</p>
                        {row.highlight && <p className="mt-0.5 text-xs text-[#A14000]">Important: Always include your mailbox ID exactly as shown.</p>}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        title={row.title}
                        disabled={row.copyValue === null}
                        className={`copy-btn h-8 shrink-0 rounded-md px-3 text-xs ${row.highlight ? `border-transparent ${orangeButton}` : "border-[#E2E2E2] text-[#0A1F44]"}`}
                        onClick={() => row.copyValue !== null && void copy(row.copyValue, row.copyLabel ?? row.label)}
                      >
                        {row.copyValue === null ? "Unavailable" : "Copy"}
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Button id="copy-complete-btn" type="button" className={`h-auto min-h-10 flex-1 gap-2 whitespace-normal rounded-lg text-[13px] ${orangeButton}`} onClick={() => void copyComplete()}>
                    <Copy className="size-4 shrink-0" aria-hidden="true" />Copy Complete Shipping Address
                  </Button>
                  <a href="#checkout-mapping" className={`${linkButton} border border-[#E2E2E2] text-[#0A1F44] hover:bg-[#F8F8F8]`}>View Address Instructions</a>
                </div>
              </section>
            </div>

            {/* Next steps */}
            <section className={panel}>
              <h2 className={`mb-3 ${heading}`}>Your next step</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <Step number={1} title="Copy Address" text="Use at checkout.">
                  <button type="button" className="copy-btn text-xs font-semibold text-[#0A1F44] hover:underline" onClick={() => void copyComplete()}>Copy Address</button>
                </Step>
                <Step number={2} title="Shop Online" text="Amazon, Walmart, eBay.">
                  <Link href="/customer/how-to-shop" className="text-xs font-semibold text-[#0A1F44] hover:underline">Shopping Guide</Link>
                </Step>
                <Step number={3} title="Pre-alert" text="Once order ships.">
                  <Link href="/customer/pre-alerts/create" className="text-xs font-semibold text-[#A14000] hover:underline">Create Pre-alert</Link>
                </Step>
              </div>
            </section>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              {/* Checkout mapping */}
              <section id="checkout-mapping" className={`${panel} scroll-mt-4 lg:col-span-7`}>
                <h2 className={heading}>Where do I paste my shipping address?</h2>
                <p className={`mt-1 ${muted}`}>Match your Surreil fields to the online store's shipping address form.</p>
                <div className="mt-3 overflow-hidden rounded-lg border border-[#E2E2E2] text-[13px]">
                  <div className="grid grid-cols-2 gap-3 bg-[#F8F8F8] px-3 py-2 text-xs font-semibold text-[#0A1F44]">
                    <span>Your Surreil Details</span>
                    <span>Generic Online Store Checkout</span>
                  </div>
                  {mapping.map((item, index) => (
                    <div key={item.surreil} className={`grid grid-cols-2 gap-3 border-t border-[#EEEEEE] px-3 py-2 ${item.highlight ? "bg-[#FFF7F1]" : ""}`}>
                      <span className="text-[#5D5F5F]">{index + 1}. {item.surreil}</span>
                      <div className="min-w-0">
                        <p className="text-xs text-[#5D5F5F]">{item.store}</p>
                        <p className={`${mono} break-words font-semibold text-[#0A1F44]`}>{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className={`mt-3 rounded-lg bg-[#F5F7FB] p-3 ${muted}`}>
                  <strong>Shipping vs. Billing Address:</strong> Use your Surreil USA address as your <em>Shipping Address</em>. For your <em>Billing Address</em>, follow your bank, card provider, and retailer requirements.
                </p>
              </section>

              {/* FAQ */}
              <section className={`${panel} lg:col-span-5`}>
                <h2 className={`mb-2 ${heading}`}>Frequently Asked Questions</h2>
                <div className="divide-y divide-[#EEEEEE]">
                  {faqs.map(faq => (
                    <details key={faq.question} className="group py-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[13px] font-semibold text-[#0A1F44]">
                        {faq.question}
                        <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className={`mt-2 break-words ${muted}`}>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </main>

      <Dialog open={modal !== null} onOpenChange={open => { if (!open) setModal(null); }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%_-_32px)] overflow-y-auto rounded-xl bg-white p-6 sm:max-w-[440px]">
          {modal === "qr" ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <DialogTitle className="text-lg text-[#0A1F44]">Your Smart Mailbox QR Code</DialogTitle>
              <DialogDescription>{fullName} · {mailbox.mailboxId}</DialogDescription>
              <div className="rounded-lg border border-[#E2E2E2] p-3"><QRCodeSVG value={mailbox.mailboxId} size={136} /></div>
              <p className={muted}>Mailbox reference only.</p>
              <Button variant="outline" className="w-full" onClick={() => setModal(null)}>Close</Button>
            </div>
          ) : modal === "download" ? (
            <div className="flex flex-col gap-3">
              <DialogTitle className="text-lg text-[#0A1F44]">Download Smart Mailbox Card</DialogTitle>
              <DialogDescription className="sr-only">Preview and download your mailbox card.</DialogDescription>
              <div className="flex flex-col gap-1 break-words rounded-lg bg-[#0A1F44] p-4 text-[13px] text-white">
                <span className="font-semibold text-[#FF6A00]">SURREIL LOGISTICS · SMART MAILBOX</span>
                <strong>{fullName} · {mailbox.mailboxId}</strong>
                <span>Always include {mailbox.mailboxId} in Address Line 2 / Suite.</span>
              </div>
              <p className="break-all text-xs text-[#5D5F5F]">Filename: Surreil-Smart-Mailbox-{mailbox.mailboxId}.pdf</p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => setModal(null)}>Close</Button>
                <Button className={orangeButton} onClick={downloadCard}>Download PDF</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <DialogTitle className="text-[#0A1F44]">Your address is ready to use!</DialogTitle>
              <DialogDescription>Paste your Surreil USA shipping address at checkout.</DialogDescription>
              <ol className="list-decimal space-y-1 pl-5 text-[13px]">
                <li>Open your favorite USA online store.</li>
                <li>Add your products to the cart.</li>
                <li>Paste your shipping address at checkout.</li>
                <li>Submit a pre-alert after your order ships.</li>
              </ol>
              <Button className="bg-[#0A1F44] text-white hover:bg-[#1D2F55]" onClick={() => setModal(null)}>Done</Button>
              <Link href="/customer/how-to-shop" className="text-center text-[13px] font-semibold text-[#0A1F44] hover:underline">Show Me How to Shop</Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatusPanel({ icon, tone, title, text, children }: { icon: ReactNode; tone: string; title: string; text: string; children: ReactNode }) {
  return (
    <section className={`${panel} flex flex-col items-center gap-3 text-center`}>
      <span className={`flex size-12 items-center justify-center rounded-full ${tone}`}>{icon}</span>
      <h2 className={heading}>{title}</h2>
      <p className={`max-w-md ${muted}`}>{text}</p>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </section>
  );
}

function ActionButton({ id, icon, label, onClick }: { id?: string; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <Button id={id} type="button" variant="outline" onClick={onClick} className="h-auto min-w-0 flex-col gap-1.5 whitespace-normal rounded-lg border-[#E2E2E2] bg-white py-3 text-xs font-semibold text-[#0A1F44] hover:border-[#FF6A00]">
      {icon}
      {label}
    </Button>
  );
}

function AddressNote({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E2E2E2] bg-white p-3">
      <span className="rounded-lg bg-[#FFF0E5] p-2 text-[#C2510A]">{icon}</span>
      <div>
        <p className="text-[13px] font-semibold text-[#0A1F44]">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-[#5D5F5F]">{text}</p>
      </div>
    </div>
  );
}

function Step({ number, title, text, children }: { number: number; title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[#E2E2E2] p-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#0A1F44] text-xs font-bold text-white">{number}</span>
      <div>
        <p className="text-[13px] font-semibold text-[#0A1F44]">{title}</p>
        <p className="mb-1.5 text-xs text-[#5D5F5F]">{text}</p>
        {children}
      </div>
    </div>
  );
}