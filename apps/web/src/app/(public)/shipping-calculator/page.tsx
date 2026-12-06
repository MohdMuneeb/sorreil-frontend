import { PublicAction, PublicCard, PublicPage } from '@/components/public/PublicPage';
import { CalculatorForm } from './CalculatorForm';

export const metadata = { title: 'Shipping calculator | Surreil Logistics' };

export default function ShippingCalculatorPage() {
  return (
    <PublicPage
      title="Shipping calculator"
      description="Get an air or sea shipping estimate in US dollars."
    >
      <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
        <PublicCard title="Package details">
          <CalculatorForm />
        </PublicCard>
        <PublicCard title="About this estimate">
          <p>
            The estimate includes freight and handling. Duties, taxes and other fees are calculated separately.
          </p>
          <PublicAction href="/rates">View shipping methods</PublicAction>
        </PublicCard>
      </div>
    </PublicPage>
  );
}
