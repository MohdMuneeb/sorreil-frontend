'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Field, publicLinkStyle, submitStyle } from '@/components/public/FormFields';

export function TrackForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code')?.trim();

  return (
    <>
      <form
        method="dialog"
        className="grid items-end gap-3 sm:grid-cols-[1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get('code')).trim();
          if (value) router.push('/track?code=' + encodeURIComponent(value));
        }}
      >
        <Field
          name="code"
          label="Tracking number"
          placeholder="Enter your tracking number"
          maxLength={100}
          required
        />
        <button className={submitStyle} type="submit">
          Track package
        </button>
      </form>
      {code && (
        <p role="status" className="rounded-xl bg-orange-50 p-3">
          <Link className={publicLinkStyle} href={"/customer/tracking/" + encodeURIComponent(code)}>
            Open tracking in the Customer Portal
          </Link>
        </p>
      )}
    </>
  );
}
