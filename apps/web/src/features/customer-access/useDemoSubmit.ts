'use client';

import { useRef, useState, type FormEvent } from 'react';

export function useDemoSubmit() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  async function submit(
    event: FormEvent<HTMLFormElement>,
    action: (data: FormData) => void | Promise<void>,
  ) {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    inFlight.current = true;
    setBusy(true);
    setMessage('');
    try {
      await action(data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The demo could not save your changes.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return { submit, busy, message, setMessage };
}
