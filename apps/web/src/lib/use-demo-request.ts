'use client';

import { useEffect, useState } from 'react';
import { workflowChanged } from '@/mocks/workflow';

type RequestState<T> =
  { state: 'loading' } | { state: 'ready'; data: T } | { state: 'error'; message: string };

export function useDemoRequest<T>(load: (signal: AbortSignal) => Promise<T>): RequestState<T> {
  const [result, setResult] = useState<{ load: typeof load; value: RequestState<T> }>();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    function refresh() {
      setRevision((current) => current + 1);
    }
    window.addEventListener(workflowChanged, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(workflowChanged, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ load, value: { state: 'ready', data } });
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            load,
            value: {
              state: 'error',
              message: error instanceof Error ? error.message : 'The demo request failed.',
            },
          });
      },
    );
    return () => controller.abort();
  }, [load, revision]);
  return result?.load === load ? result.value : { state: 'loading' };
}
