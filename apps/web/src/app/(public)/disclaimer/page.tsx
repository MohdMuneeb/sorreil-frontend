import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'Disclaimer | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Disclaimer"
      description="About the sample information shown on the Surreil website preview."
    >
      <PublicCard title="Rates and shipment information">
        <p>
          Sample rates, calculator results and tracking timelines are for demonstration. Ask Surreil
          for current pricing or shipment support.
        </p>
        <PublicAction href="/contact">Contact Surreil</PublicAction>
      </PublicCard>
    </PublicPage>
  );
}
