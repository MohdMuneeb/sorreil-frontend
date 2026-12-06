'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { customerWorkflow, payWorkflow } from '@/mocks/workflow';
import { useDemoRequest } from '@/lib/use-demo-request';
import { formatSampleRate } from '@/app/(public)/rates/sampleRates';

async function load() {
  return customerWorkflow();
}

export function WorkflowBilling() {
  const result = useDemoRequest(load);
  const invoices = result.state === 'ready' ? result.data.filter(({ bill }) => bill) : [];
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">Invoices</h1>
      {result.state === 'loading' && <p role="status">Loading invoices...</p>}
      {result.state === 'error' && <p role="alert">{result.message}</p>}
      {result.state === 'ready' && !invoices.length && (
        <p className="panel">No posted demo invoices.</p>
      )}
      {invoices.map(
        ({ id, bill, barcode, customerName, mode, measurements }) =>
          bill && (
            <article key={bill.id} id={bill.id} className="panel space-y-3">
              <h2 className="font-bold text-navy">{bill.id}</h2>
              <p>
                {customerName} / {barcode} / {mode} freight
              </p>
              <p>
                {measurements?.grams} g / {measurements?.cm.join(' x ')} cm
              </p>
              <p>
                {new Date(bill.postedAt).toLocaleDateString()} / Demo freight:{' '}
                {formatSampleRate(bill.cents)}
              </p>
              <p>{bill.paidAt ? 'Paid (simulated)' : 'Unpaid'}</p>
              {!bill.paidAt && (
                <Button
                  onClick={() => {
                    try {
                      payWorkflow(id);
                      toast.success('Demo payment saved.');
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : 'Payment failed.');
                    }
                  }}
                >
                  Simulate payment
                </Button>
              )}
            </article>
          ),
      )}
    </section>
  );
}
