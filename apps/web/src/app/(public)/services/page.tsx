import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'Shipping services | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Shipping services"
      description="Forward purchases from U.S. stores to Jamaica with Surreil."
    >
      <div className="grid gap-5 md:grid-cols-3">
        <PublicCard title="Air freight">
          <p>Choose air for smaller or time-sensitive purchases.</p>
          <PublicAction href="/rates">See sample rates</PublicAction>
        </PublicCard>
        <PublicCard title="Sea freight">
          <p>Explore sea freight for larger or heavier purchases.</p>
          <PublicAction href="/shipping-calculator">Estimate freight</PublicAction>
        </PublicCard>
        <PublicCard title="Pickup and delivery">
          <p>
            Choose a preferred Jamaica branch at sign-up. Contact our team for delivery details.
          </p>
          <PublicAction href="/contact">Contact support</PublicAction>
        </PublicCard>
      </div>
    </PublicPage>
  );
}
