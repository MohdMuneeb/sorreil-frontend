import type { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/Container';

export function PublicPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-[#f2f2f2]">
      <header className="relative isolate overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#284b7c,transparent_56%)]"
        />
        <Container className="py-12 sm:py-16">
          <Link href="/" className="text-sm font-semibold text-orange-300 hover:underline">
            Home
          </Link>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          <div aria-hidden className="mt-5 h-1 w-12 rounded-full bg-orange" />
          <p className="mt-4 max-w-2xl leading-7 text-slate-200">{description}</p>
        </Container>
      </header>
      <Container className="py-10 sm:py-14">{children}</Container>
    </div>
  );
}

export function PublicCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="h-full rounded-2xl border border-navy/10 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-navy">{title}</h2>
      <div className="mt-3 space-y-4 text-sm leading-7 text-slate-700">{children}</div>
    </section>
  );
}

export function PublicAction({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      asChild
      className="min-h-11 rounded-xl bg-[#FF6A00] px-5 font-bold text-navy hover:bg-orange-400"
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}
