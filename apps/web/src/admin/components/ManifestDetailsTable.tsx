"use client";

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

import { Button } from '@/components/portal-ui/button';

import {
  getManifestRows,
  downloadManifest,
  manifestColumns,
} from '@/api/manifestExport.api';

import type { Manifest } from '@/types/manifest';

type ManifestRow = Awaited<
  ReturnType<typeof getManifestRows>
>[number];

interface Props {
  manifest: Manifest;
  onClose: () => void;
}

export default function ManifestDetailsTable({
  manifest,
  onClose,
}: Props) {
  const [rows, setRows] = useState<ManifestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    getManifestRows(manifest)
      .then(data => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setError('Unable to load manifest.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [manifest]);

  async function handleDownload() {
    try {
      await downloadManifest(manifest);
    } catch {
      setError('Unable to download manifest.');
    }
  }

  return (
    <section className="min-w-0 rounded-lg border bg-white">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <div>
          <h2 className="text-lg font-bold text-[#0A1F44]">
            Manifest Details
          </h2>

          <p className="text-sm text-gray-500">
            {manifest.id}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            disabled={loading || !rows.length}
            onClick={handleDownload}
            className="bg-[#FF6A00] text-white hover:bg-[#E05E00]"
          >
            <Download size={16} />
            Download Excel
          </Button>

          <Button variant="outline" onClick={onClose}>
            <X size={16} />
            Close
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-b bg-gray-50 p-4 md:grid-cols-4">

        <div>
          <p className="text-xs text-gray-500">Shipping Method</p>
          <strong>{manifest.method}</strong>
        </div>

        <div>
          <p className="text-xs text-gray-500">Total Packages</p>
          <strong>{manifest.packageIds.length}</strong>
        </div>

        <div>
          <p className="text-xs text-gray-500">Total Weight</p>
          <strong>{manifest.totalWeight.toFixed(2)} lb</strong>
        </div>

        <div>
          <p className="text-xs text-gray-500">Manifest Status</p>
          <strong>{manifest.status}</strong>
        </div>

      </div>

      {error && (
        <p className="p-4 text-sm text-red-600">{error}</p>
      )}

      {loading ? (
        <p className="p-6 text-sm">Loading manifest...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1900px] text-left text-xs">

            <thead className="bg-[#0A1F44] text-white">
              <tr>
                {manifestColumns.map(column => (
                  <th
                    key={column}
                    className="whitespace-nowrap p-3"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map(row => (
                <tr
                  key={row.id}
                  className="border-b hover:bg-gray-50"
                >
                  {manifestColumns.map(column => (
                    <td
                      key={column}
                      className="whitespace-nowrap p-3"
                    >
                      {row[column] === ''
                        ? '—'
                        : row[column]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      <div className="p-4 text-xs text-gray-500">
        Total records: {rows.length}
      </div>

    </section>
  );
}