import { useEffect, useState } from 'react';

import {
  getPackagePaymentSummary,
  getAdminPackagePaymentSummary,
  PAYMENT_EVENT,
} from '@/api/payments.api';

import { INVOICE_EVENT } from '@/api/invoices.api';

import type {
  PackagePaymentSummary,
} from '@/types/payment';

export function usePackagePayment(
  packageId: string,
  scope: 'customer' | 'admin' = 'customer'
) {
  const [summary, setSummary] =
    useState<PackagePaymentSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {

    let active = true;
    let requestId = 0;

    setSummary(null);
    setLoading(true);
    setError('');

    const refresh = async () => {

      const currentRequest = ++requestId;

      try {

        const result = await (
          scope === 'admin'
            ? getAdminPackagePaymentSummary(packageId)
            : getPackagePaymentSummary(packageId)
        );

        if (active && currentRequest === requestId) {
          setSummary(result);
          setError('');
        }

      } catch {

        if (active && currentRequest === requestId) {
          setError(
            'Unable to load payment information.'
          );
        }

      } finally {

        if (active && currentRequest === requestId) {
          setLoading(false);
        }

      }
    };

    void refresh();

    window.addEventListener(PAYMENT_EVENT, refresh);
    window.addEventListener(INVOICE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);

    return () => {

      active = false;

      window.removeEventListener(PAYMENT_EVENT, refresh);
      window.removeEventListener(INVOICE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);

    };

  }, [packageId, scope]);

  return { summary, loading, error };
}