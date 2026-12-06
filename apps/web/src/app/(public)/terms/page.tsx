import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'Terms of Service | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Terms of Service"
      description="The official Surreil terms will be available when customer registration launches."
    >
      <PublicCard title="Terms availability">
        <p>Contact Surreil for the current shipping terms and service conditions.</p>
        <PublicAction href="/contact">Contact Surreil</PublicAction>
      </PublicCard>
    </PublicPage>
  );
}
