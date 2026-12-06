import { PublicAction, PublicPage } from '@/components/public/PublicPage';
import { api } from '@/lib/api';

export const metadata = { title: 'Shipping rates | Surreil Logistics' };
export const dynamic = 'force-dynamic';

type Rates = { currency: 'USD'; demo: boolean; rates: Record<'Air' | 'Sea', { rate: number; handling: number }> };

export default async function RatesPage() {
  const data = await api<Rates>('/shipping/rates').catch(() => null);
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  return (
    <PublicPage title="Rates" description="Compare estimated air and sea freight for shipments from Florida to Jamaica.">
      <div className="max-w-3xl overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <caption className="p-4 text-left font-semibold text-navy">{data?.demo ? 'Demonstration shipping rates' : 'Available shipping methods'}</caption>
          <thead className="bg-navy text-white"><tr><th className="px-4 py-3" scope="col">Method</th><th className="px-4 py-3" scope="col">Estimate</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            {(['Air', 'Sea'] as const).map(method => (
              <tr key={method}><th scope="row" className="px-4 py-3 font-semibold">{method} freight</th>
                <td className="px-4 py-3">{data ? usd.format(data.rates[method].rate) + ' per chargeable lb + ' + usd.format(data.rates[method].handling) + ' handling' : 'Rate temporarily unavailable'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="my-5 text-sm text-slate-700">{data?.demo ? 'Demo rates are for demonstration only. ' : ''}Duties and taxes are calculated separately.</p>
      <PublicAction href="/shipping-calculator">Open shipping calculator</PublicAction>
    </PublicPage>
  );
}
