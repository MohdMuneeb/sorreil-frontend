
'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  ShoppingBag,
  Plane,
  Ship,
  Package,
  FileText,
  Truck,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const STEPS = [
  {
    n: '01',
    title: 'Create Your Account',
    description:
      'Sign up and receive your personal Florida shipping address and unique Smart Mailbox ID. No setup fees.',
    icon: MapPin,
    detail: 'Get your US warehouse address',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    n: '02',
    title: 'Shop & Send Your Package',
    description:
      'Shop your favourite US stores using your Florida address. Submit your tracking number and invoice through your account.',
    icon: ShoppingBag,
    detail: 'Amazon, SHEIN, Walmart & more',
    color: 'bg-orange-50 text-[#FF6A00]',
  },
  {
    n: '03',
    title: 'Ship to Jamaica',
    description:
      'Choose air or sea shipping. We handle customs clearance and notify you when your package is ready for pickup or delivery.',
    icon: Package,
    detail: 'Air, sea & doorstep delivery',
    color: 'bg-green-50 text-green-600',
  },
];

const STORES = [
  'Amazon',
  'SHEIN',
  'eBay',
  'AliExpress',
  'Walmart',
  'Temu',
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-slate-50 py-14 sm:py-6 lg:py-6"
    >

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">

        {/* SECTION HEADER */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:mb-12">

          <div className="max-w-2xl">

            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/20 bg-[#FF6A00]/5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6A00]">

              <Zap className="size-3.5" />

              Simple & Hassle-Free

            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl lg:text-5xl">
              How Sorreil{' '}
              <span className="text-[#FF6A00]">
                works.
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              From shopping in the USA to receiving your package
              in Jamaica, we make shipping simple in just three steps.
            </p>

          </div>

          <Button
            asChild
            variant="outline"
            className="h-11 w-fit shrink-0 rounded-lg border-[#0A1F44]/20 bg-white px-5 font-semibold text-[#0A1F44] hover:border-[#FF6A00] hover:text-[#FF6A00]"
          >
            <Link href="/signup">
              Get Started
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>

        </div>

        {/* STEPS GRID */}
        <div className="relative grid gap-4 md:grid-cols-3 md:gap-5">

          {STEPS.map((step, index) => {

            const Icon = step.icon;

            return (

              <Card
                key={step.n}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6A00]/40 hover:shadow-xl hover:shadow-[#0A1F44]/5"
              >

                <CardContent className="relative flex h-full flex-col p-5 sm:p-6">

                  {/* CARD TOP */}
                  <div className="mb-5 flex items-center justify-between">

                    <div
                      className={`flex size-12 items-center justify-center rounded-xl ${step.color} transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="size-6" />
                    </div>

                    <span className="text-4xl font-black tracking-tight text-slate-100 transition-colors duration-300 group-hover:text-[#FF6A00]/15">
                      {step.n}
                    </span>

                  </div>

                  {/* STEP CONTENT */}
                  <div className="flex-1">

                    <h3 className="mb-2 text-lg font-bold text-[#0A1F44] sm:text-xl">
                      {step.title}
                    </h3>

                    <p className="text-sm leading-7 text-slate-500">
                      {step.description}
                    </p>

                  </div>

                  {/* BOTTOM DETAIL */}
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">

                    <CheckCircle2 className="size-4 shrink-0 text-[#FF6A00]" />

                    <span className="text-xs font-semibold text-slate-600">
                      {step.detail}
                    </span>

                    {index === 2 && (
                      <Truck className="ml-auto size-4 text-[#FF6A00]" />
                    )}

                  </div>

                  {/* HOVER ACCENT */}
                  <div className="absolute bottom-0 left-0 h-1 w-0 bg-[#FF6A00] transition-all duration-300 group-hover:w-full" />

                </CardContent>

              </Card>

            );

          })}

        </div>

        {/* SHOPPING STORES */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div className="shrink-0">

              <div className="flex items-center gap-2">

                <ShoppingBag className="size-5 text-[#FF6A00]" />

                <h3 className="text-sm font-bold text-[#0A1F44] sm:text-base">
                  Shop from your favourite stores
                </h3>

              </div>

              <p className="mt-1 text-xs text-slate-500">
                We bring your US purchases straight to Jamaica.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-2">

              {STORES.map((store) => (

                <span
                  key={store}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 transition-all duration-200 hover:border-[#FF6A00]/40 hover:bg-[#FF6A00]/5 hover:text-[#FF6A00] sm:text-sm"
                >
                  {store}
                </span>

              ))}

            </div>

          </div>

        </div>

        {/* BOTTOM SHIPPING INFO */}
        <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-xl bg-[#0A1F44] px-5 py-4 text-center sm:flex-row sm:text-left">

          <div className="flex items-center gap-3">

            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#FF6A00]">
              <Ship className="size-5" />
            </div>

            <div>

              <p className="text-sm font-bold text-white">
                Your packages. Our priority.
              </p>

              <p className="text-xs text-white/60">
                Reliable shipping from the USA to Jamaica.
              </p>

            </div>

          </div>

          <Link
            href="/shipping-calculator"
            className="inline-flex shrink-0 items-center gap-2 text-xs font-bold text-[#FF6A00] transition-colors hover:text-white"
          >
            Calculate Shipping
            <ArrowRight className="size-4" />
          </Link>

        </div>

      </div>

    </section>
  );
}
