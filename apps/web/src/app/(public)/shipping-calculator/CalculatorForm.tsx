'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FormNotice, SelectField, submitStyle } from '@/components/public/FormFields';
import { calculateShipping } from '@/api/shippingCalculator.api';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function CalculatorForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [estimate, setEstimate] = useState('');
  const [breakdown, setBreakdown] = useState('');
  const [showDutyLink, setShowDutyLink] = useState(false);

  return (
    <form
      method="dialog"
      className="space-y-5"
      onChange={() => {
        setEstimate('');
        setError('');
        setBreakdown('');
        setShowDutyLink(false);
      }}
      onReset={() => {
        setEstimate('');
        setError('');
        setBreakdown('');
        setShowDutyLink(false);
      }}
      onSubmit={async event => {
        event.preventDefault();
        if (loading) return;
        const data = new FormData(event.currentTarget);
        setLoading(true);
        setError('');
        setEstimate('');
        setBreakdown('');
        setShowDutyLink(false);
        try {
          const quotes = await calculateShipping({
            weight: Number(data.get('weight')),
            weightUnit: data.get('unit') === 'kg' ? 'kg' : 'lbs',
            length: Number(data.get('length')),
            width: Number(data.get('width')),
            height: Number(data.get('height')),
            dimensionUnit: 'in',
            declaredValue: Number(data.get('declared-value')),
            currency: 'USD',
          });
          const quote = quotes.find(item => item.method === (data.get('method') === 'Air' ? 'air' : 'sea'));
          if (!quote) {
            setEstimate('No estimate is available for this shipping method.');
            return;
          }
          setEstimate('Estimated shipping cost: ' + usd.format(quote.total));
          setBreakdown(quote.chargeable.toFixed(2) + ' lb chargeable weight. Freight ' + usd.format(quote.freight) + '. Handling ' + usd.format(quote.handling));
          setShowDutyLink(Number(data.get('declared-value')) > 100);
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : 'Unable to load a shipping estimate.');
        } finally {
          setLoading(false);
        }
      }}
    >
      <p className="text-sm font-semibold text-navy">United States to Jamaica</p>
      <fieldset disabled={loading} className="grid gap-4 sm:grid-cols-2">
        <Field
          name="weight"
          label="Package weight"
          type="number"
          step="any"
          min="0.001"
          placeholder="1.5"
          required
        />
        <SelectField
          name="unit"
          label="Weight unit"
          placeholder="Choose unit"
          options={['kg', 'lb']}
          required
        />
        <SelectField
          name="method"
          label="Shipping method"
          placeholder="Choose method"
          options={['Air', 'Sea']}
          required
        />
        <Field
          name="declared-value"
          label="Declared value (USD, optional)"
          type="number"
          min="0"
          step="0.01"
          placeholder="100.00"
        />
        <Field name="length" label="Length (in)" type="number" min="0.01" step="any" required />
        <Field name="width" label="Width (in)" type="number" min="0.01" step="any" required />
        <Field name="height" label="Height (in)" type="number" min="0.01" step="any" required />
      </fieldset>
      <button className={submitStyle} type="submit" disabled={loading}>
        {loading ? "Calculating..." : "Estimate freight"}
      </button>
      <Button type="reset" variant="outline" className="ml-2" disabled={loading}>
        Reset
      </Button>
      {error && <p role="alert">{error}</p>}
      <FormNotice message={estimate} />
      {breakdown && <p className="text-sm">{breakdown}</p>}
      <p className="text-xs text-muted-foreground">
        Final charges may change after warehouse weighing and applicable
        fees.
      </p>
      {showDutyLink && (
        <p>
          For a duty estimate, use{' '}
          <a
            className="font-semibold text-navy underline"
            href="https://jca.gov.jm/e-services/whats-my-duty/"
          >
            Jamaica Customs' duty estimator
          </a>
          .
        </p>
      )}
    </form>
  );
}
