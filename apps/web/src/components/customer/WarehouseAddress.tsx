'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useCustomer } from '@/features/customer-access/CustomerSession';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export const demoWarehouse = {
  id: 'FL-DEMO',
  line1: '100 Example Logistics Way',
  city: 'Miami',
  state: 'FL',
  zip: '00000',
  country: 'United States',
};

export function WarehouseAddress() {
  const { session } = useCustomer();
  const [copied, setCopied] = useState('');
  const fields = [
    ['Recipient', session.name],
    ['Address line 1', demoWarehouse.line1],
    ['Address line 2 (mailbox ID)', session.mailbox],
    ['City', demoWarehouse.city],
    ['State', demoWarehouse.state],
    ['Postal code', demoWarehouse.zip],
    ['Country', demoWarehouse.country],
  ] as const;
  const full = [
    session.name,
    demoWarehouse.line1,
    session.mailbox,
    `${demoWarehouse.city}, ${demoWarehouse.state} ${demoWarehouse.zip}`,
    demoWarehouse.country,
  ].join('\n');

  async function copy(label: string, value: string) {
    setCopied('');
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      toast.success(label + ' copied.');
    } catch {
      toast.error('Clipboard unavailable. Select and copy the address manually.');
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-navy">Your USA warehouse address</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Fictional demo address. Include your mailbox ID on address line 2 at checkout.
        </p>
        <address className="whitespace-pre-line break-words rounded-xl bg-navy-soft p-4 text-sm not-italic leading-6 text-navy">
          {full}
        </address>
        <Button
          variant="outline"
          className="mr-2 mb-2"
          onClick={() => void copy('Mailbox ID', session.mailbox)}
        >
          <Copy aria-hidden /> Copy mailbox ID
        </Button>
        <Dialog onOpenChange={() => setCopied('')}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Copy aria-hidden /> Copy my address
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85dvh] overflow-y-auto">
            <DialogTitle>Copy warehouse address</DialogTitle>
            <DialogDescription>
              Copy each field or the full address. Keep your mailbox ID on address line 2.
            </DialogDescription>
            <dl className="divide-y">
              {fields.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="break-words text-sm font-semibold">{value}</dd>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-11 shrink-0"
                    aria-label={'Copy ' + label}
                    onClick={() => void copy(label, value)}
                  >
                    <Copy aria-hidden />
                  </Button>
                </div>
              ))}
            </dl>
            <Button onClick={() => void copy('Full address', full)}>Copy full address</Button>
            <p role="status" className="text-sm">
              {copied && copied + ' copied.'}
            </p>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
