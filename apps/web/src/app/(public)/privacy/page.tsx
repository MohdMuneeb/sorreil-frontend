import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';

export const metadata = { title: 'Privacy Policy | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Privacy Policy"
      description="The official privacy policy will be available when customer registration launches."
    >
      <PublicCard title="Frontend preview">
        <p>
          These preview forms are designed for sample information. Contact Surreil for questions
          about its privacy practices.
        </p>
        <PublicAction href="/contact">Contact Surreil</PublicAction>
      </PublicCard>
    </PublicPage>
  );
}
