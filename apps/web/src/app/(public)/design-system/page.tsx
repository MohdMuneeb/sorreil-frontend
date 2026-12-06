'use client';

import { useId, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { PACKAGE_STATUSES } from '@surreil/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Container } from '@/components/layout/Container';
import { DataTable } from '@/components/shared/DataTable';

const palette = [
  { name: 'Navy', hex: '#0A1F44', className: 'bg-navy text-white' },
  { name: 'Orange', hex: '#FF6A00', className: 'bg-orange text-ink' },
  { name: 'Black', hex: '#000000', className: 'bg-ink text-white' },
  { name: 'Light gray', hex: '#F2F2F2', className: 'bg-light text-ink' },
];
const rows = [
  { id: 'SRL-100234', status: PACKAGE_STATUSES[1] },
  { id: 'SRL-100235', status: PACKAGE_STATUSES[13] },
];
const columns = [
  { id: 'id', label: 'Tracking', cell: (row: (typeof rows)[number]) => row.id },
  {
    id: 'status',
    label: 'Status',
    cell: (row: (typeof rows)[number]) => <StatusBadge status={row.status} />,
  },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel space-y-4">
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  const id = useId();
  const [tracking, setTracking] = useState('');
  const [method, setMethod] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [tableState, setTableState] = useState('ready');

  async function validate(event: FormEvent) {
    event.preventDefault();
    if (!/^SRL-\d{6}$/i.test(tracking.trim())) {
      setError('Enter a tracking number like SRL-100234.');
      return;
    }
    if (!method) {
      setError('Choose a shipping method.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      toast.success('Sample form submitted.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container className="flex flex-col gap-6 py-10">
      <div>
        <h1 className="text-3xl font-extrabold text-navy">Design system</h1>
        <p className="mt-2 text-muted-foreground">Surreil Logistics · Montserrat</p>
      </div>
      <Section title="Brand and typography">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {palette.map((color) => (
            <div
              key={color.name}
              className={'rounded-lg p-3 text-sm font-semibold ' + color.className}
            >
              {color.name}
              <span className="block font-mono text-xs">{color.hex}</span>
            </div>
          ))}
        </div>
        <p className="text-2xl font-bold text-navy">Shipment heading</p>
        <p className="text-base">Package table body text</p>
        <p className="text-xs text-muted-foreground">Secondary details and timestamps</p>
      </Section>
      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => toast.success('Primary action')}>Primary</Button>
          <Button variant="secondary" onClick={() => toast.info('Secondary action')}>
            Secondary
          </Button>
          <Button variant="outline" onClick={() => toast('Outline action')}>
            Outline
          </Button>
          <Button disabled>Disabled</Button>
          <Button disabled aria-busy="true">Loading</Button>
        </div>
      </Section>
      <Section title="Form controls and validation">
        <form noValidate onSubmit={validate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor={id + '-tracking'}>Tracking number</Label>
              <Input
                id={id + '-tracking'}
                placeholder="SRL-100234"
                required
                value={tracking}
                onChange={(event) => setTracking(event.target.value)}
                aria-invalid={Boolean(error && !/^SRL-\d{6}$/i.test(tracking.trim()))}
                aria-describedby={error ? id + '-error' : undefined}
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor={id + '-method'}>Shipping method</Label>
              <Select required value={method} onValueChange={setMethod}>
                <SelectTrigger
                  id={id + '-method'}
                  aria-describedby={error ? id + '-error' : undefined}
                >
                  <SelectValue placeholder="Choose a method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="air">Air</SelectItem>
                  <SelectItem value="sea">Sea</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && (
            <p id={id + '-error'} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={saving} aria-busy={saving}>
            {saving ? 'Submitting…' : 'Submit sample'}
          </Button>
        </form>
      </Section>
      <Section title="Status badges">
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 13].map((index) => (
            <StatusBadge key={index} status={PACKAGE_STATUSES[index]} />
          ))}
          <Badge variant="danger">Lookup failed</Badge>
        </div>
      </Section>
      <Section title="Table states">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Table state
          <select
            className="field"
            value={tableState}
            onChange={(event) => setTableState(event.target.value)}
          >
            <option value="ready">Ready</option>
            <option value="loading">Loading</option>
            <option value="empty">Empty</option>
            <option value="error">Error</option>
          </select>
        </label>
        <DataTable
          rows={tableState === 'ready' ? rows : []}
          columns={columns}
          loading={tableState === 'loading'}
          error={tableState === 'error' ? 'Packages could not be loaded.' : undefined}
        />
      </Section>
      <Section title="Dialog and notifications">
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-bold text-navy">Confirm action</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  Confirm to show a success notification.
                </DialogDescription>
              </DialogHeader>
              <DialogClose asChild>
                <Button onClick={() => toast.success('Confirmed')}>Confirm</Button>
              </DialogClose>
            </DialogContent>
          </Dialog>
          <Button onClick={() => toast.info('Sample notification')}>Show toast</Button>
        </div>
      </Section>
    </Container>
  );
}
