'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useDemoRequest } from '@/lib/use-demo-request';
import { customerWorkflow, markWorkflowNotice } from '@/mocks/workflow';
import { toast } from 'sonner';

async function load() {
  return customerWorkflow();
}

export function WorkflowNotifications() {
  const result = useDemoRequest(load);
  const notices =
    result.state === 'ready'
      ? result.data
          .flatMap((row) => row.notices.map((notice) => ({ ...notice, row })))
          .sort((a, b) => b.at.localeCompare(a.at))
      : [];
  const unread = notices.filter(({ read }) => !read).length;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={`Notifications (${unread} unread)`}>
          <Bell aria-hidden /> {unread}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Notifications</DialogTitle>
        <DialogDescription>Updates for your demo packages and invoices.</DialogDescription>
        {result.state === 'error' && <p role="alert">{result.message}</p>}
        {!notices.length && <p role="status">No notifications yet.</p>}
        <ul className="max-h-[55dvh] divide-y overflow-y-auto">
          {notices.map(({ id, text, row, read }) => (
            <li key={id} className="space-y-1 py-2 text-sm">
              <p className={read ? '' : 'font-bold'}>
                {text} / {row.barcode}
              </p>
              <DialogClose asChild>
                <Link
                  href={
                    row.bill
                      ? '/customer/invoices#' + row.bill.id
                      : '/customer/packages?q=' + encodeURIComponent(row.barcode)
                  }
                  className="underline"
                >
                  View record
                </Link>
              </DialogClose>
              {!read && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    try {
                      markWorkflowNotice(row.id, id);
                    } catch (error) {
                      toast.error(
                        error instanceof Error ? error.message : 'Could not update notification.',
                      );
                    }
                  }}
                >
                  Mark as read
                </Button>
              )}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
