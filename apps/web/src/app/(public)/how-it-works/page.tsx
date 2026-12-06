import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'How it works | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="How it works"
      description="From your first U.S. order to collection in Jamaica."
    >
      <ol className="grid gap-5 sm:grid-cols-2">
        <li>
          <PublicCard title="1. Create an account">
            <p>Choose a personal or business account and select your preferred branch.</p>
            <PublicAction href="/signup">Sign up</PublicAction>
          </PublicCard>
        </li>
        <li>
          <PublicCard title="2. Shop U.S. stores">
            <p>Use your Florida warehouse address and Smart Mailbox ID at checkout.</p>
          </PublicCard>
        </li>
        <li>
          <PublicCard title="3. Pre-alert and track">
            <p>Keep your retailer invoice and carrier tracking number handy for your pre-alert.</p>
            <PublicAction href="/track">Open tracking</PublicAction>
          </PublicCard>
        </li>
        <li>
          <PublicCard title="4. Receive your parcel">
            <p>
              Check your shipment updates to see when your parcel is ready for collection or
              delivery.
            </p>
          </PublicCard>
        </li>
      </ol>
    </PublicPage>
  );
}
