"use client";

import { useEffect, useState } from 'react';
import { usePortalSearchParams } from "@/hooks/usePortalSearchParams";
import {
  Plane,
  Ship,
  Package,
  Truck,
  Plus,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Badge } from '@/components/portal-ui/badge';

import {
  listManifests,
  createManifest,
  dispatchManifest,
  arriveManifest,
} from '@/api/manifests.api';

import ManifestDetailsTable from '@/admin/components/ManifestDetailsTable';

import { listAdminPackages } from '@/api/adminPackages.api';
import { listReceipts } from '@/api/receiving.api';

import type { Manifest } from '@/types/manifest';
import type { AdminPackage } from '@/types/adminPackage';

export default function AdminManifestsPage() {
  const [manifests, setManifests] = useState<Manifest[]>([]);
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [params, setParams] = usePortalSearchParams();

  const selectedIds = params
    .get('packageIds')
    ?.split(',')
    .filter(Boolean);

  const selectedMethod = params.get('method');

  const [receivedIds, setReceivedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  async function load() {
    const [rows, parcels, receipts] = await Promise.all([listManifests(), listAdminPackages(), listReceipts()]);
    setManifests(rows);
    setPackages(parcels);
    setReceivedIds(new Set(receipts.map(receipt => receipt.id)));
  }

  useEffect(() => {
    void load().catch(() => setError('Unable to load manifests.')).finally(() => setLoading(false));
  }, []);

  if (loading) return <p role="status">Loading manifests...</p>;

  const assignedIds = new Set(
    manifests.flatMap(m => m.packageIds)
  );

  const ready = packages.filter(p =>
    p.status === 'Ready to Dispatch' &&
    p.location === 'Florida' &&
    receivedIds.has(p.id) &&
    !assignedIds.has(p.id) &&
    (!selectedIds?.length || selectedIds.includes(p.id))
  );

  const air = ready.filter(p => p.method === 'Air');
  const sea = ready.filter(p => p.method === 'Sea');

  async function handleCreate(method: 'Air' | 'Sea') {
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const manifest = await createManifest(
        method,
        selectedIds?.length ? selectedIds : undefined
      );

      await load();
      setParams({});
      setMessage(`${manifest.id} created successfully.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Creation failed.');
    } finally {
      setBusy(false);
    }
  }

  async function updateShipment(id: string, action: 'dispatch' | 'arrive') {
    const dispatching = action === 'dispatch';
    if (!window.confirm(dispatching ? 'Dispatch this manifest to Jamaica?' : 'Mark this manifest as arrived?')) {
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await (dispatching ? dispatchManifest(id) : arriveManifest(id));
      await load();
      setMessage(dispatching ? 'Manifest dispatched successfully.' : 'Manifest marked as arrived.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update manifest status.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-w-0 space-y-5 text-[#0A1F44]">

      <div>
        <h1 className="text-2xl font-bold">
          Manifests & Dispatch
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Prepare international shipments from Florida to Jamaica.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Ready Packages',
            value: ready.length,
            icon: Package,
          },
          {
            label: 'Draft Manifests',
            value: manifests.filter(m => m.status === 'Draft').length,
            icon: Package,
          },
          {
            label: 'Dispatched',
            value: manifests.filter(m => m.status === 'Dispatched').length,
            icon: Truck,
          },
          {
            label: 'Arrived',
            value: manifests.filter(m => m.status === 'Arrived').length,
            icon: Ship,
          },
        ].map(c => (
          <div key={c.label} className="rounded-lg border bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-gray-500">{c.label}</p>
              <c.icon size={18} />
            </div>
            <p className="mt-3 text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {message && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {selectedIds?.length ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white p-3">
          <p className="text-sm">
            Selected packages: {selectedIds.length}
          </p>
          <Button variant="outline" onClick={() => setParams({})}>
            Show All Packages
          </Button>
        </div>
      ) : null}

      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-4 font-semibold">
          Generate Shipping Manifest
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {([
            { method: 'Air', rows: air, icon: Plane },
            { method: 'Sea', rows: sea, icon: Ship },
          ] as const).map(c => (
            <div key={c.method} className="rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-50 p-3 text-[#FF6A00]">
                  <c.icon size={24} />
                </div>
                <div>
                  <h3 className="font-bold">{c.method} Freight</h3>
                  <p className="text-xs text-gray-500">
                    Florida → Jamaica
                  </p>
                </div>
              </div>

              <div className="my-5 flex justify-between text-sm">
                <span>Ready Packages: <b>{c.rows.length}</b></span>
                <span>
                  Weight: <b>{c.rows.reduce((s, p) => s + p.weight, 0).toFixed(2)} lb</b>
                </span>
              </div>

              <Button
                className="w-full bg-[#FF6A00] text-white hover:bg-[#E05E00]"
                disabled={
                  busy ||
                  !c.rows.length ||
                  (!!selectedMethod && selectedMethod !== c.method)
                }
                onClick={() => handleCreate(c.method)}
              >
                <Plus size={16} />
                Generate {c.method} Manifest
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border bg-white">
        <div className="border-b p-4">
          <h2 className="font-semibold">All Manifests</h2>
        </div>

        {!manifests.length ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No manifests created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  {[
                    'Manifest ID',
                    'Method',
                    'Packages',
                    'Weight',
                    'Created',
                    'Status',
                    'Actions',
                  ].map(h => (
                    <th key={h} className="p-4">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {manifests.map(m => (
                  <tr key={m.id} className="border-t">
                    <td className="p-4 font-semibold">{m.id}</td>
                    <td className="p-4">{m.method}</td>
                    <td className="p-4">{m.packageIds.length}</td>
                    <td className="p-4">{m.totalWeight.toFixed(2)} lb</td>
                    <td className="p-4">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <Badge variant="outline">
                        {m.status}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setExpanded(expanded === m.id ? null : m.id)
                          }
                        >
                          View
                        </Button>

                        {(m.status === 'Draft' || m.status === 'Dispatched') && (
                          <Button
                            size="sm"
                            disabled={busy}
                            className="bg-[#0A1F44] text-white"
                            onClick={() => void updateShipment(m.id, m.status === "Draft" ? "dispatch" : "arrive")}
                          >
                            {m.status === "Draft" ? "Dispatch" : "Mark Arrived"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {manifests
        .filter(m => m.id === expanded)
        .map(m => (
          <ManifestDetailsTable
            key={m.id}
            manifest={m}
            onClose={() => setExpanded(null)}
          />
        ))}

    </main>
  );
}