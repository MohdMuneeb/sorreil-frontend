'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const invoiceLimit = 10 * 1024 * 1024;

export function validateInvoice(file: File | null) {
  if (!file) return 'Choose a purchase invoice.';
  const extension = /\.([^.]+)$/.exec(file.name)?.[1].toLowerCase();
  const types: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
  };
  if (
    !extension ||
    !Object.hasOwn(types, extension) ||
    (file.type && file.type !== types[extension])
  ) {
    return 'Choose a PDF, JPG or PNG invoice.';
  }
  if (!file.size || file.size > invoiceLimit) return 'Choose a non-empty invoice up to 10 MB.';
  return '';
}

export function InvoiceField({
  file,
  error,
  onSelect,
}: {
  file: File | null;
  error?: string;
  onSelect: (file: File | null) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="invoice">Purchase invoice</Label>
      <Input
        id="invoice"
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        aria-invalid={Boolean(error)}
        aria-describedby="invoice-hint invoice-error"
        onChange={(event) => {
          onSelect(event.target.files?.[0] ?? null);
          event.target.value = '';
        }}
      />
      <p id="invoice-hint" className="text-xs text-muted-foreground">
        PDF, JPG or PNG. Maximum 10 MB. Use a fictional demo file.
      </p>
      {file && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="break-all">
            {file.name} ({Math.ceil(file.size / 1024)} KB)
          </span>
          <Button type="button" variant="outline" onClick={() => onSelect(null)}>
            Remove invoice
          </Button>
        </div>
      )}
      <p id="invoice-error" role="status" className="text-sm text-destructive">
        {error}
      </p>
    </div>
  );
}
