import { PublicCard, PublicAction, PublicPage } from '@/components/public/PublicPage';
import { DEFAULT_BRANCHES } from '@surreil/shared';
export const metadata = { title: 'Contact Surreil | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Contact Surreil"
      description="Get help with shipping, branch pickup or your account."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <PublicCard title="Customer support">
          <p>
            <a className="font-semibold text-navy underline" href="tel:+18765135193">
              +1 (876) 513-5193
            </a>
          </p>
          <p>
            <a
              className="break-all font-semibold text-navy underline"
              href="mailto:info@sorreillogistics.com"
            >
              info@sorreillogistics.com
            </a>
          </p>
          <dl>
            <div>
              <dt className="font-semibold">Monday to Friday</dt>
              <dd>8:30 AM to 5:30 PM</dd>
            </div>
            <div className="mt-2">
              <dt className="font-semibold">Saturday</dt>
              <dd>9:00 AM to 4:30 PM</dd>
            </div>
          </dl>
        </PublicCard>
        <PublicCard title="Jamaica branches">
          <ul className="grid gap-2 sm:grid-cols-2">
            {DEFAULT_BRANCHES.map(({ code, name }) => (
              <li key={code} className="rounded-lg bg-slate-50 px-3 py-2">
                {name}
              </li>
            ))}
          </ul>
          <p>Contact support to confirm the address and pickup hours for your branch.</p>
        </PublicCard>
      </div>
    </PublicPage>
  );
}
