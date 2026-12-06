
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Package,
  Plane,
  Ship,
  Truck,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
} from '@/components/ui/card';

import { Container } from '../layout/Container';

const TRACKING_STEPS = [
  {
    label: 'Received',
    icon: Package,
  },
  {
    label: 'Departed',
    icon: Plane,
  },
  {
    label: 'Arrived in Jamaica',
    icon: Ship,
  },
  {
    label: 'Out for delivery',
    icon: Truck,
  },
];

export function Hero() {
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState('');

  function handleTrack(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!trackingNumber.trim()) return;

    router.push('/track?code=' + encodeURIComponent(trackingNumber.trim()));
  }

  return (
    <section className="overflow-hidden bg-slate-50 py-16 md:py-12">

      <Container>

        {/* HERO CONTENT */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* LEFT CONTENT */}
          <div>

            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/20 bg-[#FF6A00]/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#0A1F44]">

              <span className="size-2 rounded-full bg-[#FF6A00]" />

              Air · Sea · Ground freight to Jamaica

            </span>

            <h1 className="mb-6 max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#0A1F44] sm:text-5xl lg:text-6xl">

              Shipping you can follow{' '}

              <span className="text-[#FF6A00]">
                from door to door.
              </span>

            </h1>

            <p className="mb-8 max-w-lg text-base leading-8 text-slate-500 md:text-lg">

              Air, sea and ground freight to Jamaica, with free
              delivery to your home or office and tracking at
              every step.

            </p>

            {/* CTA BUTTONS */}
            <div className="flex flex-wrap items-center gap-3">

              <Button
                asChild
                className="h-12 rounded-lg bg-[#FF6A00] px-6 font-semibold text-white shadow-sm hover:bg-[#e85d00]"
              >
                <Link href="/signup">
                  Create account
                  <ArrowUpRight className="ml-2 size-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-12 rounded-lg border-[#0A1F44]/20 bg-white px-6 font-semibold text-[#0A1F44] hover:border-[#FF6A00] hover:bg-[#FF6A00]/5 hover:text-[#FF6A00]"
              >
                <Link href="/how-it-works">
                  Watch how it works
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

            </div>

            {/* TRUST POINTS */}
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 className="size-4 text-[#FF6A00]" />
                Door-to-door delivery
              </div>

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 className="size-4 text-[#FF6A00]" />
                Real-time tracking
              </div>

            </div>

          </div>

          {/* RIGHT IMAGE */}
          <div className="relative">

            <div className="relative h-[300px] overflow-hidden rounded-2xl sm:h-[400px] lg:h-[440px]">

              <img
                src="https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80"
                alt="Container ship transporting cargo across the sea"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44]/40 via-transparent to-transparent" />

            </div>

            {/* FLOATING TRACKING BADGE */}
            <div className="absolute bottom-5 left-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:bottom-7 sm:left-7">

              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#FF6A00]/10 text-[#FF6A00]">

                <Ship className="size-5" />

              </div>

              <div>

                <p className="text-sm font-bold text-[#0A1F44]">
                  SR-20418
                </p>

                <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-green-600">

                  <CheckCircle2 className="size-3.5" />

                  Arrived in Jamaica

                </span>

              </div>

            </div>

            {/* FLOATING DELIVERY BADGE */}
            <div className="absolute right-4 top-5 flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 shadow-lg sm:right-6 sm:top-6">

              <div className="flex size-8 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Truck className="size-4" />
              </div>

              <div>
                <p className="text-xs font-bold text-[#0A1F44]">
                  Free Delivery
                </p>
                <p className="text-[10px] text-slate-500">
                  To your doorstep
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* PACKAGE TRACKING */}
        <Card
          id="track"
          className="mt-16 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >

          <CardContent className="p-5 sm:p-8">

            {/* TRACKING HEADER */}
            <div className="mb-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

              <div>

                <div className="mb-2 flex items-center gap-2">

                  <Package className="size-5 text-[#FF6A00]" />

                  <h3 className="text-xl font-bold text-[#0A1F44]">
                    Where is your package?
                  </h3>

                </div>

                <p className="text-sm text-slate-500">
                  Enter your tracking number for its latest status.
                </p>

              </div>

              {/* TRACKING FORM */}
              <form
                onSubmit={handleTrack}
                className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-md"
              >

                <Input
                  type="text"
                  placeholder="Tracking number"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="h-12 rounded-lg border-slate-200 bg-slate-50 focus-visible:ring-[#FF6A00]"
                />

                <Button
                  type="submit"
                  className="h-12 rounded-lg bg-[#FF6A00] px-6 font-semibold text-white hover:bg-[#e85d00]"
                >
                  Track
                  <ArrowRight className="ml-2 size-4" />
                </Button>

              </form>

            </div>

            {/* TRACKING PROGRESS */}
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">

              {TRACKING_STEPS.map((step, index) => {

                const Icon = step.icon;
                const completed = index < 3;

                return (

                  <div
                    key={step.label}
                    className="relative flex items-center gap-3"
                  >

                    <div
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? 'bg-[#FF6A00]/10 text-[#FF6A00]'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >

                      {completed ? (
                        <CheckCircle2 className="size-5" />
                      ) : (
                        <Icon className="size-5" />
                      )}

                    </div>

                    <div>

                      <p
                        className={`text-xs font-semibold sm:text-sm ${
                          completed
                            ? 'text-[#0A1F44]'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {completed ? 'Completed' : 'Pending'}
                      </p>

                    </div>

                  </div>

                );

              })}

            </div>

          </CardContent>

        </Card>

      </Container>

    </section>
  );
}
