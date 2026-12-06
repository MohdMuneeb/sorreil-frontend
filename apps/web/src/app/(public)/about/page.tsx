import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'About Surreil | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="About Surreil"
      description="Package forwarding for shoppers and businesses in Jamaica."
    >
      <div className="grid gap-5 md:grid-cols-2">
        <PublicCard title="From Florida to Jamaica">
          <p>
            Use your Smart Mailbox ID when you send U.S. purchases to the Florida warehouse. Surreil
            forwards parcels to Jamaica by air or sea.
          </p>
          <PublicAction href="/how-it-works">See how it works</PublicAction>
        </PublicCard>
        <PublicCard title="Local support">
          <p>Our Jamaica branch network supports pickup and shipment enquiries.</p>
          <PublicAction href="/contact">Find branch locations</PublicAction>
        </PublicCard>
      </div>
    </PublicPage>
  );
}
