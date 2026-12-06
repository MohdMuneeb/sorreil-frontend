import { Suspense } from 'react';
import { PublicAction, PublicCard, PublicPage } from '@/components/public/PublicPage';
import { TrackForm } from './TrackForm';

export const metadata = { title: 'Track a package | Surreil Logistics' };

export default function TrackPage() {
  return (
    <PublicPage
      title="Track a package"
      description="Enter a tracking number to look up your shipment in the Customer Portal."
    >
      <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
        <PublicCard title="Shipment lookup">
          <Suspense fallback={<p>Loading the shipment tracker…</p>}>
            <TrackForm />
          </Suspense>
        </PublicCard>
        <PublicCard title="Need help finding a parcel?">
          <p>Keep your retailer’s carrier tracking number handy when contacting support.</p>
          <PublicAction href="/contact">Contact support</PublicAction>
        </PublicCard>
      </div>
    </PublicPage>
  );
}
