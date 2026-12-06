'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { submitWorkflow } from '@/mocks/workflow';
import { useCustomer } from '@/features/customer-access/CustomerSession';
import { useDemoSubmit } from '@/features/customer-access/useDemoSubmit';
import { readText } from '@/features/customer-access/signupDetails';
import {
  Field,
  FieldLabel,
  SelectField,
  FormNotice,
  fieldStyle,
} from '@/components/public/FormFields';
import { Button } from '@/components/ui/button';
import { InvoiceField, validateInvoice } from './InvoiceField';
import { demoWarehouse } from './WarehouseAddress';

export function parseUsdCents(value: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return NaN;
  const [whole, fraction = ''] = value.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : NaN;
}

export function weightToGrams(weight: number, unit: string) {
  return weight * (unit === 'lb' ? 453.59237 : 1000);
}

async function createPreAlert(data: FormData, invoice: File) {
  const error = validateInvoice(invoice);
  if (error) throw new Error(error);
  const merchant = readText(data, 'vendor');
  const barcode = readText(data, 'tracking').toUpperCase();
  const description = readText(data, 'description');
  const valueCents = parseUsdCents(readText(data, 'declared-value'));
  const unit = readText(data, 'unit');
  const grams = Math.round(weightToGrams(Number(readText(data, 'weight')), unit));
  const quantity = Number(readText(data, 'quantity'));
  if (!merchant || !description || !/^[A-Z0-9][A-Z0-9 ._-]{1,99}$/.test(barcode)) {
    throw new Error('Enter a vendor, description and a valid carrier tracking number.');
  }
  if (
    !Number.isSafeInteger(valueCents) ||
    valueCents <= 0 ||
    !Number.isSafeInteger(grams) ||
    grams <= 0 ||
    !['kg', 'lb'].includes(unit) ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      'Enter a positive USD value and weight, a weight unit and a whole package quantity.',
    );
  }

  await submitWorkflow(
    {
      barcode,
      merchant,
      description,
      quantity,
      carrier: readText(data, 'carrier'),
      notes: readText(data, 'notes'),
      valueCents,
      currency: 'USD',
      grams,
      warehouseId: demoWarehouse.id,
    },
    invoice,
  );
}

export function PreAlertForm() {
  const { session } = useCustomer();
  const router = useRouter();
  const [invoice, setInvoice] = useState<File | null>(null);
  const [invoiceError, setInvoiceError] = useState('');
  const [showDutyLink, setShowDutyLink] = useState(false);
  const { busy, message, submit } = useDemoSubmit();

  return (
    <form
      method="dialog"
      className="panel space-y-5"
      onSubmit={(event) =>
        submit(event, async (data) => {
          const error = validateInvoice(invoice);
          setInvoiceError(error);
          if (error || !invoice) return;
          await createPreAlert(data, invoice);
          toast.success('Pre-alert saved to Expected Packages.');
          router.replace('/customer/packages?stage=expected');
        })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="recipient" label="Recipient" value={session.name} readOnly />
        <Field
          name="warehouse"
          label="Assigned warehouse"
          value="Florida warehouse (demo)"
          readOnly
        />
        <Field name="vendor" label="Vendor or store" maxLength={100} required />
        <Field name="carrier" label="Carrier (optional)" maxLength={80} />
        <Field name="tracking" label="Tracking number" maxLength={100} required />
        <Field name="description" label="Package description" maxLength={200} required />
        <Field
          name="quantity"
          label="Quantity"
          type="number"
          defaultValue={1}
          min={1}
          step={1}
          required
        />
        <Field
          name="declared-value"
          label="Declared purchase value (USD)"
          type="number"
          min="0.01"
          step="0.01"
          required
          onChange={(event) => setShowDutyLink(parseUsdCents(event.target.value) > 10000)}
        />
        <Field
          name="weight"
          label="Estimated weight"
          type="number"
          min="0.001"
          step="any"
          required
        />
        <SelectField
          name="unit"
          label="Weight unit"
          placeholder="Choose unit"
          options={['lb', 'kg']}
          required
        />
      </div>
      {showDutyLink && (
        <p className="text-sm">
          <a
            className="font-semibold text-navy underline"
            href="https://jca.gov.jm/e-services/whats-my-duty/"
          >
            Estimate applicable duties with Jamaica Customs
          </a>
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Use a fictional invoice. The selected demo attachment is saved in this browser.
      </p>
      <InvoiceField
        file={invoice}
        error={invoiceError}
        onSelect={(file) => {
          const error = file ? validateInvoice(file) : '';
          setInvoiceError(error);
          setInvoice(error ? null : file);
        }}
      />
      <FieldLabel label="Notes (optional)" name="notes">
        <textarea id="notes" name="notes" className={fieldStyle} maxLength={500} rows={3} />
      </FieldLabel>
      <FormNotice message={message} error={Boolean(message)} />
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Save pre-alert'}
      </Button>
    </form>
  );
}
