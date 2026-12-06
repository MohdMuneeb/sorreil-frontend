import InvoicesPaymentsPage from "@/customer/pages/InvoicesPaymentsPage";
import Screen from "@/customer/pages/CustomerModulePendingPage";

import { ExistingPreAlertPage } from "@/customer/pages/CreatePreAlertPage";

export default async function Page({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const [module, id, action] = section;
  if (module === "pre-alerts" && id && (section.length === 2 || (section.length === 3 && action === "edit"))) {
    return <ExistingPreAlertPage id={id} editing={action === "edit"} />;
  }

  if (module === "invoices" && id && section.length === 2) return <InvoicesPaymentsPage key={id} invoiceId={id} />;

  return <Screen />;
}
