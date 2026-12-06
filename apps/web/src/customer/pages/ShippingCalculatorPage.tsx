"use client";

import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import Link from "next/link";
import { ArrowRight, Calculator, Info, Plane, RotateCcw, Ship } from 'lucide-react';
import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/portal-ui/dialog';
import { calculateShipping, estimateShipping } from '@/api/shippingCalculator.api';
import type { ShippingInput, ShippingQuote } from '@/api/shippingCalculator.api';

const defaults = { weight: '5', length: '12', width: '8', height: '6', declaredValue: '80.00' };
const panel = 'rounded-xl border border-[#E2E2E2] bg-white shadow-sm';
const field = 'h-10 w-full min-w-0 rounded-lg border border-[#E2E2E2] bg-white px-3 text-[13px]';
const select = 'border border-[#E2E2E2] bg-[#F8F8F8] text-[13px] font-medium text-[#0A1F44] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]';
const label = 'mb-1.5 block text-[13px] font-semibold text-[#0A1F44]';
const errorText = 'mt-1 text-xs text-red-700';
const muted = 'text-[#5D5F5F]';
const money = (n: number) => `USD ${n.toFixed(2)}`;
const lbs = (n: number) => `${n.toFixed(1)} lbs`;
const methodName = (q: ShippingQuote) => q.method === 'air' ? 'Air Freight' : 'Sea Freight';

export default function ShippingCalculatorPage() {
  const [values, setValues] = useState(defaults);
  const [weightUnit, setWeightUnit] = useState<ShippingInput['weightUnit']>('lbs');
  const [dimensionUnit, setDimensionUnit] = useState<ShippingInput['dimensionUnit']>('in');
  const [currency, setCurrency] = useState<ShippingInput['currency']>('USD');
  const [quotes, setQuotes] = useState<ShippingQuote[]>([]);
  const [selected, setSelected] = useState<ShippingQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ weight: false, dimensions: false, value: false });
  const [failure, setFailure] = useState('');
  const positive = (s: string) => Number.isFinite(Number(s)) && Number(s) > 0;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = { weight: !positive(values.weight), dimensions: ![values.length, values.width, values.height].every(positive), value: !Number.isFinite(Number(values.declaredValue)) || Number(values.declaredValue) < 0 };
    setErrors(next); if (Object.values(next).some(Boolean)) return;
    setLoading(true); setFailure('');
    try { setQuotes(await calculateShipping({ weight: Number(values.weight), length: Number(values.length), width: Number(values.width), height: Number(values.height), declaredValue: Number(values.declaredValue), weightUnit, dimensionUnit, currency })); }
    catch { setQuotes([]); setFailure('Unable to calculate estimates. Please try again.'); }
    finally { setLoading(false); }
  }
  function reset() { setValues({ weight: '', length: '', width: '', height: '', declaredValue: '' }); setQuotes([]); setErrors({ weight: false, dimensions: false, value: false }); setFailure(''); }
  function numberField(key: keyof typeof defaults, placeholder: string, min = 0.1, extra = '') {
    return <Input id={`calc-${key}`} type="number" min={min} step={key === 'declaredValue' ? '0.01' : '0.1'} placeholder={placeholder} value={values[key]} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))} className={`${field} font-mono ${extra}`} />;
  }
  function withUnit(input: ReactNode, unit: ReactNode) {
    return <div className="flex">{input}{unit}</div>;
  }
  const unitSelect = `${select} h-10 w-20 shrink-0 rounded-r-lg border-l-0 px-2`;

  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4 pb-24 text-[#1A1C1C] sm:p-5 lg:pb-6">
    {/* <header>
      <h1 className="text-xl font-bold tracking-tight text-[#0A1F44] sm:text-2xl">Shipping Calculator</h1>
      <p className={`mt-0.5 text-[13px] ${muted}`}>Estimate your shipping costs from the USA to Jamaica.</p>
    </header> */}

    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      <section className={`${panel} p-4 sm:p-5 lg:col-span-5`}>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <h2 className="text-[15px] font-semibold text-[#0A1F44]">Shipment Information</h2>

          <div className="flex items-center gap-2 rounded-lg bg-[#F5F7FB] p-3">
            <Place title="Shipping From" code="US" country="United States" />
            <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#FF6A00]" />
            <Place title="Shipping To" code="JM" country="Jamaica" />
          </div>

          <div>
            <label htmlFor="calc-weight" className={label}>Package Weight</label>
            {withUnit(numberField('weight', '0.0', 0.1, 'rounded-r-none'),
              <select aria-label="Weight unit" className={unitSelect} value={weightUnit} onChange={e => setWeightUnit(e.target.value as ShippingInput['weightUnit'])}><option>lbs</option><option>kg</option></select>)}
            {errors.weight && <p className={errorText}>Enter a valid weight greater than 0.</p>}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#0A1F44]">Package Dimensions</span>
              <select aria-label="Dimension unit" className={`${select} h-8 rounded-md px-2`} value={dimensionUnit} onChange={e => setDimensionUnit(e.target.value as ShippingInput['dimensionUnit'])}><option value="in">inches</option><option value="cm">centimeters</option></select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['length', 'width', 'height'] as const).map(key => <div key={key} className="min-w-0">
                <label htmlFor={`calc-${key}`} className={`mb-1 block text-xs capitalize ${muted}`}>{key}</label>
                {numberField(key, key[0].toUpperCase())}
              </div>)}
            </div>
            {errors.dimensions && <p className={errorText}>All dimensions must be greater than 0.</p>}
            <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>Larger boxes may be billed by volumetric weight if it exceeds actual weight.</p>
          </div>

          <div>
            <label htmlFor="calc-declaredValue" className={label}>Declared Purchase Value</label>
            {withUnit(numberField('declaredValue', '0.00', 0, 'rounded-r-none'),
              <select aria-label="Currency" className={unitSelect} value={currency} onChange={e => setCurrency(e.target.value as ShippingInput['currency'])}><option>USD</option><option>JMD</option></select>)}
            {errors.value && <p className={errorText}>Declared value cannot be negative.</p>}
          </div>

          <div className="flex flex-col gap-2 border-t border-[#EEEEEE] pt-4 sm:flex-row">
            <Button type="submit" disabled={loading} className="h-10 w-full rounded-lg bg-[#FF6A00] font-semibold text-[#0A1F44] hover:bg-[#E05E00] sm:flex-1"><Calculator className="mr-1.5 size-4" />Calculate Shipping Cost</Button>
            <Button type="button" variant="outline" disabled={loading} onClick={reset} className="h-10 rounded-lg border-[#E2E2E2] text-[13px] text-[#5D5F5F]"><RotateCcw className="mr-1.5 size-3.5" />Reset</Button>
          </div>
        </form>
      </section>

      <section className="flex min-w-0 flex-col gap-3 lg:col-span-7">
        <div className={`${panel} p-4 sm:p-5`}>
          <h2 className="mb-3 text-[15px] font-semibold text-[#0A1F44]">Estimated Shipping Options</h2>
          {loading ? <div role="status">
            <p className={`text-xs ${muted}`}>Calculating shipping estimates...</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">{[1, 2].map(i => <div key={i} className="h-56 animate-pulse rounded-lg bg-[#F2F2F2]" />)}</div>
          </div> : failure ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{failure}</div>
            : !quotes.length ? <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[#D5D9E2] bg-[#FAFBFC] px-4 py-10 text-center">
              <Calculator className="size-11 rounded-full bg-[#FFF0E5] p-2.5 text-[#FF6A00]" />
              <p className="text-sm font-semibold text-[#0A1F44]">Enter your package details to compare shipping costs.</p>
              <p className={`max-w-sm text-xs leading-relaxed ${muted}`}>Fill in your package weight and dimensions to view Air Freight and Sea Freight estimates.</p>
            </div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {quotes.map(q => <article key={q.method} className="flex flex-col gap-3 rounded-lg border border-[#E2E2E2] p-4 transition hover:border-[#0A1F44]/30 hover:shadow-md">
                <div className="flex items-center gap-2.5">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${q.method === 'air' ? 'bg-[#DBEAFE] text-[#1E3A8A]' : 'bg-[#FFF0E5] text-[#C2510A]'}`}>{q.method === 'air' ? <Plane size={18} /> : <Ship size={18} />}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#0A1F44]">{methodName(q)}</h3>
                    <p className={`text-xs ${muted}`}>{q.method === 'air' ? 'Faster' : 'Economical'} shipping option.</p>
                  </div>
                </div>
                <div className="rounded-lg bg-[#F5F7FB] p-3">
                  <p className={`text-xs ${muted}`}>Estimated Shipping Cost</p>
                  <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#0A1F44]">{money(q.total)}</p>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <Detail name="Chargeable Weight" value={lbs(q.chargeable)} />
                  <Detail name="Estimated Duration" value={`Standard ${q.method} schedule`} />
                </dl>
                <Button variant="outline" onClick={() => setSelected(q)} className="mt-auto h-9 w-full rounded-lg border-[#0A1F44]/20 text-[13px] text-[#0A1F44]">View Breakdown</Button>
              </article>)}
            </div>}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#FFD9BF] bg-[#FFF7F1] p-3.5">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#FF6A00]" />
          <div className="text-xs leading-relaxed">
            <p className={muted}>These are estimated shipping charges. Final charges depend on verified package measurements, applicable fees, and customs processing.</p>
            <Link href="/customer/support" className="mt-1 inline-block font-semibold text-[#0A1F44] hover:underline">Contact Support</Link>
          </div>
        </div>
      </section>
    </div>

    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-white p-5">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-[#0A1F44]">Estimated Cost Breakdown</DialogTitle>
          <DialogDescription>{selected && methodName(selected)} · USA to Jamaica</DialogDescription>
        </DialogHeader>
        {selected && <>
          <dl className="space-y-2 border-y border-[#E2E2E2] py-3 text-[13px]">
            <Detail name="Shipping Method" value={methodName(selected)} />
            <Detail name="Actual Package Weight" value={lbs(selected.actual)} />
            <Detail name="Volumetric Weight" value={lbs(selected.volumetric)} />
            <Detail name="Chargeable Weight" value={lbs(selected.chargeable)} />
            <div className="border-t pt-2"><Detail name="Freight Charges" value={money(selected.freight)} /></div>
            <Detail name="Applicable Handling Charges" value={money(selected.handling)} />
            <div className="rounded-lg bg-[#F5F7FB] p-3 font-bold"><Detail name="Total Estimated Shipping Cost" value={money(selected.total)} /></div>
          </dl>
          <p className={`rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] p-3 text-xs leading-relaxed ${muted}`}>Customs duties, GCT, and other government taxes are not included in this estimate and are assessed separately upon arrival in Jamaica.</p>
          <Button onClick={() => setSelected(null)} className="ml-auto bg-[#0A1F44] text-white hover:bg-[#1D2F55]">Close</Button>
        </>}
      </DialogContent>
    </Dialog>
  </main>;
}

function Place({ title, code, country }: { title: string; code: string; country: string }) {
  return <div className="min-w-0 flex-1">
    <p className={`text-[11px] ${muted}`}>{title}</p>
    <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-[#0A1F44]">
      <span aria-hidden="true" className="rounded bg-[#0A1F44] px-1 py-0.5 text-[10px] text-white">{code}</span>
      <span className="truncate">{country}</span>
    </p>
  </div>;
}

function Detail({ name, value }: { name: string; value: string }) {
  return <div className="flex justify-between gap-2"><dt className={muted}>{name}</dt><dd className="text-right font-medium">{value}</dd></div>;
}