'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Ellipsis } from 'lucide-react';
import { CUSTOMER_NAV } from '@/lib/nav';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Brand } from './Brand';

export function CustomerNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <aside className="shrink-0 md:sticky md:top-0 md:h-dvh md:w-56 md:overflow-y-auto md:bg-navy md:p-4 md:text-white">
      <div className="hidden px-1 pb-8 md:block">
        <Brand href="/customer/dashboard" inverse />
      </div>
      <nav
        aria-label="Customer portal"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-navy/10 bg-white pb-[env(safe-area-inset-bottom)] md:static md:flex md:flex-col md:gap-1 md:border-0 md:bg-transparent"
      >
        {CUSTOMER_NAV.map(({ href, label, icon: Icon }, index) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`${index < 3 ? 'flex' : 'hidden md:flex'} min-h-14 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center text-[11px] font-semibold text-navy hover:bg-navy-soft aria-[current=page]:bg-navy-soft md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm md:text-white md:hover:bg-white/10 md:aria-[current=page]:bg-orange md:aria-[current=page]:text-ink`}
          >
            <Icon aria-hidden className="size-5 shrink-0" />
            {label}
          </Link>
        ))}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              className="h-14 flex-col gap-1 text-[11px] font-semibold text-navy md:hidden"
            >
              <Ellipsis aria-hidden /> More
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>More customer tools</DialogTitle>
            <DialogDescription>Choose where to go in your account.</DialogDescription>
            <nav aria-label="More customer tools" className="grid gap-1">
              {CUSTOMER_NAV.slice(3).map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-navy hover:bg-navy-soft"
                >
                  <Icon aria-hidden className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </DialogContent>
        </Dialog>
      </nav>
    </aside>
  );
}
