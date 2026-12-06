'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ScanInput({
  onScan,
  label = 'Scan barcode',
}: {
  onScan: (code: string) => void;
  label?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const input = ref.current;
    if (!input) return;
    const code = input.value.trim();
    input.value = '';
    input.focus();
    setEmpty(!code);
    if (code) onScan(code);
  }

  return (
    <form method="dialog" onSubmit={submit} className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap gap-2">
        <Input
          ref={ref}
          id={id}
          name="barcode"
          className="min-w-36 flex-1"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={empty}
          aria-describedby={id + '-hint'}
          onChange={() => setEmpty(false)}
        />
        <Button type="submit">Look up</Button>
      </div>
      <p id={id + '-hint'} className="text-sm text-muted-foreground">
        Scan a barcode or type it and press Enter.
      </p>
      {empty && (
        <p role="alert" className="text-sm text-destructive">
          Enter a barcode.
        </p>
      )}
    </form>
  );
}
