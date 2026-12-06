import type { Invoice } from "@/types/invoice";
import { calculateInvoiceTotal, chargeLabels } from "@/api/invoices.api";
import { formatMoney } from "@/lib/paymentUtils";

export async function downloadInvoicePdf(invoice: Invoice) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  let y = 20;
  function line(text: string, size = 11) {
    pdf.setFontSize(size);
    const lines: string[] = pdf.splitTextToSize(text, 174);
    for (const entry of lines) {
      if (y > 274) { pdf.addPage(); y = 20; }
      pdf.text(entry, 18, y);
      y += 6;
    }
  }
  line("Sorreil Logistics - Freight Invoice", 18);
  line(invoice.id + "  " + invoice.status);
  if (invoice.demo) line("DEMONSTRATION INVOICE - NO PAYMENT REQUEST");
  line(invoice.customerName + " | " + invoice.mailboxId + " | " + invoice.branch);
  line("Date: " + new Date(invoice.createdAt).toLocaleDateString());
  line("Currency: JMD | Exchange rate: " + invoice.exchangeRate);
  for (const item of invoice.packages) {
    y += 3;
    line(item.trackingNumber + " | " + item.description, 12);
    line(item.shippingMethod + " freight | " + item.weightLb + " lb");
    for (const key of Object.keys(chargeLabels) as (keyof typeof chargeLabels)[]) {
      if (item.charges[key]) line(chargeLabels[key] + ": " + formatMoney(item.charges[key], "JMD"));
    }
    line("Package total: " + formatMoney(calculateInvoiceTotal(item.charges), "JMD"));
  }
  y += 4;
  line("Subtotal: " + formatMoney(invoice.subtotal, "JMD"));
  line("Total: " + formatMoney(invoice.total, "JMD"), 14);
  if (invoice.notes) line("Notes: " + invoice.notes);
  pdf.save(invoice.id + ".pdf");
}
