'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { PACKAGE_STATUS_LABELS } from '@surreil/shared';
import { toast } from 'sonner';
import { ScanInput } from './ScanInput';
import { AccessDenied, useStaff } from '@/lib/demo-session';
import { useDemoRequest } from '@/lib/use-demo-request';
import { Button } from '@/components/ui/button';
import { Field, SelectField } from '@/components/public/FormFields';
import {
  staffWorkflow,
  updateWorkflow,
  workflowActions,
  openWorkflowInvoice,
} from '@/mocks/workflow';
import { formatSampleRate } from '@/app/(public)/rates/sampleRates';

export function WorkflowDesk() {
  const { session } = useStaff();
  const load = useCallback(async () => (session ? staffWorkflow(session.id) : []), [session]);
  const result = useDemoRequest(load);
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState('');
  const canView = session?.permissions.some(
    (grant) => grant === 'demo.packages.view' || grant === 'demo.billing.view',
  );
  if (!session || !canView) return <AccessDenied />;
  const rows = result.state === 'ready' ? result.data : [];
  const matches = rows.filter((row) =>
    [row.barcode, row.mailbox, row.customerName].some((value) =>
      value.toLowerCase().includes(query.toLowerCase()),
    ),
  );
  const row = rows.find(({ id }) => id === selection);
  const staffId = session.id;

  function run(action: () => void) {
    try {
      action();
      toast.success('Demo package updated.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update package.');
    }
  }

  function receive(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() =>
      updateWorkflow(staffId, id, 'receive', {
        mailbox: String(data.get('mailbox')),
        grams: Number(data.get('grams')),
        cm: ['length', 'width', 'height'].map((name) => Number(data.get(name))),
        condition: String(data.get('condition')),
        mode: String(data.get('mode')),
        notes: String(data.get('intake-notes') ?? ''),
      }),
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-navy">Connected package workflow</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Same-origin demo. Pre-alerts, scans and billing actions use fictional data.
        </p>
      </div>
      <div className="panel space-y-4">
        <ScanInput
          label="Scan workflow barcode"
          onScan={(barcode) => {
            const match = rows.find((item) => item.barcode.toUpperCase() === barcode.toUpperCase());
            if (!match) {
              setSelection('');
              toast.error('Barcode not found for this role.');
              return;
            }
            if (match.id === selection) {
              toast.info('This package is already open.');
              return;
            }
            setQuery('');
            setSelection(match.id);
          }}
        />
        <Field
          name="workflow-search"
          label="Search tracking number, mailbox or customer"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {result.state === 'loading' && <p role="status">Loading packages...</p>}
        {result.state === 'error' && <p role="alert">{result.message}</p>}
        {result.state === 'ready' && !matches.length && (
          <p role="status">No matching pre-alerts for this role.</p>
        )}
        <ul className="space-y-2">
          {matches.map((item) => (
            <li key={item.id}>
              <Button
                variant="outline"
                aria-pressed={selection === item.id}
                className="h-auto min-h-10 max-w-full whitespace-normal text-left"
                onClick={() => setSelection(item.id)}
              >
                {item.barcode} / {item.mailbox} / {PACKAGE_STATUS_LABELS[item.status]}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      {row && (
        <section className="panel space-y-4" aria-label="Selected package">
          <h2 className="text-lg font-bold text-navy">
            {row.customerName} / {row.mailbox}
          </h2>
          <p>
            {row.merchant}: {row.description} ({row.quantity})
          </p>
          <p>
            {row.barcode} / {row.mode}
            {row.manifest && ' / ' + row.manifest}
          </p>
          <p>{PACKAGE_STATUS_LABELS[row.status]}</p>
          {row.measurements && (
            <p>
              {row.measurements.grams} g / {row.measurements.cm.join(' x ')} cm /{' '}
              {row.measurements.condition}
            </p>
          )}
          {row.bill && (
            <p>
              {row.bill.id} / {formatSampleRate(row.bill.cents)} /{' '}
              {row.bill.paidAt ? 'Paid (demo)' : 'Unpaid'}
            </p>
          )}
          <Button
            variant="outline"
            onClick={() =>
              void openWorkflowInvoice(row.id, staffId).catch((error: Error) =>
                toast.error(error.message),
              )
            }
          >
            Download retailer invoice
          </Button>
          {staffId === 'warehouse' && row.status === 'PKG_REGISTERED' && (
            <form
              key={row.id}
              method="dialog"
              onSubmit={(event) => receive(event, row.id)}
              className="space-y-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field name="mailbox" label="Confirm mailbox ID" required />
                <Field
                  name="grams"
                  label="Actual weight (g)"
                  type="number"
                  min="1"
                  step="1"
                  required
                />
                {['length', 'width', 'height'].map((name) => (
                  <Field
                    key={name}
                    name={name}
                    label={name + ' (cm)'}
                    type="number"
                    min="0.1"
                    step="any"
                    required
                  />
                ))}
                <SelectField
                  name="mode"
                  label="Freight method"
                  options={['Air', 'Sea']}
                  placeholder={'Preferred: ' + row.mode}
                  required
                />
                <SelectField
                  name="condition"
                  label="Condition"
                  options={['Good', 'Damaged', 'Resealed']}
                  placeholder="Choose condition"
                  required
                />
                <Field name="intake-notes" label="Intake notes (optional)" maxLength={500} />
              </div>
              <Button type="submit">Receive at Florida warehouse</Button>
            </form>
          )}
          <div className="flex flex-wrap gap-2">
            {workflowActions(row, staffId).map(({ action, label }) => (
              <Button
                key={action}
                onClick={() => run(() => updateWorkflow(staffId, row.id, action))}
              >
                {label}
              </Button>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
