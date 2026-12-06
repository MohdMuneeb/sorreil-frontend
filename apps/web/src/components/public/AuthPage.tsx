import type { ReactNode } from 'react';
import Image from 'next/image';
import { Brand } from '@/components/layout/Brand';
import { ArrowUpRight, MapPin, Package } from 'lucide-react';

export function AuthPage({
  title,
  accent,
  description,
  wide,
  centered,
  children,
}: {
  title: string;
  accent: string;
  description: string;
  wide?: boolean;
  centered?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="bg-[#f2f2f2] px-4 py-8 sm:px-6 sm:py-12">
      <div
        className={`mx-auto grid overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm ${wide ? 'max-w-6xl' : centered ? 'max-w-md' : 'max-w-5xl md:grid-cols-[.9fr_1fr]'}`}
      >
        {!wide && !centered && (
          <aside className="relative hidden min-h-full overflow-hidden bg-navy p-9 text-white md:flex md:flex-col md:justify-end lg:p-12">
            <Image
              src="/warehouse.png"
              alt=""
              fill
              sizes="(min-width: 768px) 480px, 1px"
              className="object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/10" />
            <div className="relative space-y-5">
              <Package aria-hidden className="size-9 text-orange" />
              <p className="max-w-xs text-3xl font-extrabold tracking-tight">
                Your U.S. orders, on their way to Jamaica.
              </p>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white/85">
                <MapPin aria-hidden className="size-4" /> Florida{' '}
                <ArrowUpRight aria-hidden className="size-4 text-orange" /> Jamaica
              </div>
            </div>
          </aside>
        )}
        <div className={wide ? 'p-5 sm:p-10' : 'p-5 sm:p-9 lg:p-11'}>
          {centered && (
            <div className="mb-4 flex justify-center">
              <Brand />
            </div>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            {title} <span className="text-[#a83c00]">{accent}</span>
          </h1>
          <p className="mt-3 mb-7 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            {description}
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
