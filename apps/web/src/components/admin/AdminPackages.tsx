'use client';

import { useCallback, useState } from 'react';
import { PACKAGE_STATUSES, PACKAGE_STATUS_LABELS, type PackageStatus } from '@surreil/shared';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/DataTable';
import { packageColumns, updatedColumn } from '@/components/shared/PackageTable';
import { getAdminPackages, previewBulkPackages } from '@/lib/api';
import { hasPermission } from '@/lib/permissions';
import { useDemoRequest } from '@/lib/use-demo-request';
import type { StaffSession } from '@/mocks/fixtures';

const statusOptions = PACKAGE_STATUSES.map((value) => ({
  value,
  label: PACKAGE_STATUS_LABELS[value],
}));

export function AdminPackages({ session }: { session: StaffSession }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<PackageStatus | ''>('');
  const load = useCallback(
    (signal: AbortSignal) => getAdminPackages(session.id, search, status, signal),
    [session.id, search, status],
  );
  const result = useDemoRequest(load);

  async function bulk(ids: string[]) {
    try {
      const { count } = await previewBulkPackages(session.id, ids);
      toast.success(count + ' packages eligible for this demo action.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not check the selection.');
    }
  }

  return (
    <section className="panel space-y-4">
      <h1 className="text-2xl font-bold text-navy">Packages</h1>
      <DataTable
        rows={result.state === 'ready' ? result.data : []}
        columns={[
          ...packageColumns,
          updatedColumn(session.scope === 'florida' ? 'America/New_York' : 'America/Jamaica'),
        ]}
        loading={result.state === 'loading'}
        error={result.state === 'error' ? result.message : undefined}
        search={{ value: search, onChange: setSearch }}
        filter={{ value: status, onChange: setStatus, options: statusOptions }}
        onBulk={hasPermission(session, 'demo.packages.bulk') ? bulk : undefined}
      />
    </section>
  );
}
