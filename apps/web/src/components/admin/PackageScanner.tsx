'use client';

import { useEffect, useRef, useState } from 'react';
import { ScanInput } from './ScanInput';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { scanPackage } from '@/lib/api';
import { AccessDenied, Can, useStaff } from '@/lib/demo-session';
import type { Permission } from '@/lib/permissions';
import type { DemoPackage } from '@/mocks/fixtures';

type ScanResult =
  | { state: 'pending' }
  | { state: 'success'; pkg: DemoPackage }
  | { state: 'error'; message: string };

type Entry = { id: number; code: string; result: ScanResult };

function Scanner({ staffId }: { staffId: string }) {
  const [history, setHistory] = useState<Entry[]>([]);
  const counter = useRef(0);
  const seen = useRef(new Set<string>());
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  function handleScan(barcode: string) {
    const code = barcode.toUpperCase();
    const id = ++counter.current;
    const duplicate = seen.current.has(code);
    const entry: Entry = {
      id,
      code,
      result: duplicate ? { state: 'error', message: 'Duplicate scan.' } : { state: 'pending' },
    };
    setHistory((current) => [entry, ...current].slice(0, 20));
    if (duplicate) return;

    // Reserve the code before starting the request so rapid repeat scans cannot race.
    seen.current.add(code);
    function complete(result: ScanResult) {
      if (active.current)
        setHistory((current) =>
          current.map((entry) => (entry.id === id ? { ...entry, result } : entry)),
        );
    }
    void scanPackage(staffId, code).then(
      (pkg) => complete({ state: 'success', pkg }),
      (error: unknown) => {
        seen.current.delete(code);
        complete({
          state: 'error',
          message: error instanceof Error ? error.message : 'Scan failed.',
        });
      },
    );
  }

  return (
    <section className="panel mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy">Scan packages</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Try demo barcodes SRL-100234 and SRL-100236.
        </p>
      </div>
      <ScanInput onScan={handleScan} />
      <h2 className="font-bold text-navy">Recent scans</h2>
      <ul aria-live="polite" className="space-y-2">
        {!history.length && <li className="text-sm text-muted-foreground">No scans yet.</li>}
        {history.map(({ id, code, result }) => (
          <li key={id} className="flex flex-wrap items-center gap-2 rounded-lg bg-light p-3">
            <span className="min-w-0 flex-1 break-all font-mono text-sm">{code}</span>
            {result.state === 'pending' && <Badge variant="info">Checking…</Badge>}
            {result.state === 'success' && (
              <>
                <Badge variant="success">Scanned</Badge>
                <StatusBadge status={result.pkg.status} />
              </>
            )}
            {result.state === 'error' && <Badge variant="danger">{result.message}</Badge>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PackageScanner({ permission }: { permission: Permission }) {
  const { session } = useStaff();
  return (
    <Can permission={permission} fallback={<AccessDenied />}>
      {session && <Scanner key={session.id} staffId={session.id} />}
    </Can>
  );
}
