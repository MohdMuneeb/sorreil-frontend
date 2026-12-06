'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Filter<Value extends string> {
  value: Value | '';
  onChange: (value: Value | '') => void;
  options: readonly { value: Value; label: string }[];
}

interface Props<Row extends { id: string }, Value extends string> {
  rows: readonly Row[];
  columns: readonly { id: string; label: string; cell: (row: Row) => ReactNode }[];
  search?: { value: string; onChange: (value: string) => void };
  filter?: Filter<Value>;
  loading?: boolean;
  error?: string;
  onBulk?: (ids: string[]) => Promise<void>;
}

export function DataTable<Row extends { id: string }, Value extends string>({
  rows,
  columns,
  search,
  filter,
  loading,
  error,
  onBulk,
}: Props<Row, Value>) {
  const id = useId();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [selection, setSelection] = useState(new Set<string>());
  const [busy, setBusy] = useState(false);
  const selectAll = useRef<HTMLInputElement>(null);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * size, current * size);
  const visibleIds = visible.map((row) => row.id);
  const picked = rows.filter((row) => selection.has(row.id)).map((row) => row.id);
  const someVisible = visibleIds.some((value) => selection.has(value));
  const allVisible = visibleIds.length > 0 && visibleIds.every((value) => selection.has(value));

  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = someVisible && !allVisible;
  }, [someVisible, allVisible]);

  function updateSelection(ids: string[], checked: boolean) {
    setSelection((previous) => {
      const next = new Set(previous);
      for (const rowId of ids) {
        if (checked) next.add(rowId);
        else next.delete(rowId);
      }
      return next;
    });
  }

  function resetResults() {
    setPage(1);
    setSelection(new Set());
  }

  async function applyBulk(action: NonNullable<Props<Row, Value>['onBulk']>) {
    setBusy(true);
    try {
      await action(picked);
    } finally {
      setBusy(false);
    }
  }

  const filtered = Boolean(search?.value.trim() || filter?.value);
  return (
    <div className="space-y-4" aria-busy={loading || busy}>
      {(search || filter) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {search && (
            <label htmlFor={id + '-search'} className="grid gap-1 text-sm font-semibold text-navy">
              Search packages
              <Input
                id={id + '-search'}
                type="search"
                value={search.value}
                onChange={(event) => {
                  resetResults();
                  search.onChange(event.target.value);
                }}
              />
            </label>
          )}
          {filter && (
            <label className="grid gap-1 text-sm font-semibold text-navy">
              Package status
              <select
                className="field"
                value={filter.value}
                onChange={(event) => {
                  resetResults();
                  filter.onChange(
                    filter.options.find((option) => option.value === event.target.value)?.value ??
                      '',
                  );
                }}
              >
                <option value="">All statuses</option>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
      {onBulk && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span aria-live="polite">{picked.length} selected</span>
          <Button
            variant="secondary"
            disabled={busy || loading || !picked.length}
            onClick={() => void applyBulk(onBulk)}
          >
            {busy ? 'Checking selection…' : 'Preview bulk action'}
          </Button>
        </div>
      )}
      {loading ? (
        <p role="status">Loading packages…</p>
      ) : error ? (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      ) : !rows.length ? (
        <p role="status">
          {filtered ? 'No packages match your search or filters.' : 'No packages to display.'}
        </p>
      ) : (
        <>
          <Table aria-label="Packages">
            <TableHeader>
              <TableRow>
                {onBulk && (
                  <TableHead>
                    <input
                      ref={selectAll}
                      type="checkbox"
                      aria-label="Select all visible rows"
                      checked={allVisible}
                      onChange={(event) => updateSelection(visibleIds, event.target.checked)}
                      className="size-5 accent-navy"
                    />
                  </TableHead>
                )}
                {columns.map((column) => (
                  <TableHead key={column.id}>{column.label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((row) => (
                <TableRow key={row.id}>
                  {onBulk && (
                    <TableCell>
                      <input
                        type="checkbox"
                        aria-label={'Select ' + row.id}
                        checked={selection.has(row.id)}
                        onChange={(event) => updateSelection([row.id], event.target.checked)}
                        className="size-5 accent-navy"
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell key={column.id}>{column.cell(row)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <label className="flex items-center gap-2">
              Rows per page
              <select
                className="field"
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                {[5, 10, 25].map((count) => (
                  <option key={count}>{count}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </Button>
              <span aria-live="polite">
                {current} / {pages}
              </span>
              <Button
                variant="outline"
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
