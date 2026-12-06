
import Link from 'next/link';
import Image from 'next/image';

import {
  ShoppingBag,
  ClipboardCheck,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Headset,
  Truck,
  Smartphone,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const PROCESS = [
  {
    number: '01',
    title: 'Shop',
    description: 'Shop from Amazon, SHEIN, eBay and other US stores.',
    icon: ShoppingBag,
  },
  {
    number: '02',
    title: 'Book',
    description: 'Choose your preferred shipping method and book online.',
    icon: ClipboardCheck,
  },
  {
    number: '03',
    title: 'Track',
    description: 'Follow your package from our warehouse to Jamaica.',
    icon: MapPin,
  },
  {
    number: '04',
    title: 'Receive',
    description: 'Get your package delivered to your home or office.',
    icon: PackageCheck,
  },
];

const FEATURES = [
  {
    title: 'Package Protection',
    description: 'Insurance options for added peace of mind.',
    icon: ShieldCheck,
  },
  {
    title: 'Shipment Updates',
    description: 'Stay informed throughout the delivery process.',
    icon: MapPin,
  },
  {
    title: 'Shopping Assistance',
    description: 'Get help purchasing from US online stores.',
    icon: ShoppingBag,
  },
  {
    title: 'Customer Support',
    description: 'Our team is here to help when you need us.',
    icon: Headset,
  },
  {
    title: 'Home Delivery',
    description: 'Convenient delivery to your home or office.',
    icon: Truck,
  },
  {
    title: 'Digital Convenience',
    description: 'Manage your shipments online with ease.',
    icon: Smartphone,
  },
];

export function Features() {
  return (
    <>
      {/* HOW IT WORKS */}
      <section className="overflow-hidden bg-[#F8FAFC] py-14 sm:py-16 lg:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">

          {/* HEADER */}
          <div className="mb-10 max-w-xl">

            <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
              <span className="size-2 rounded-full bg-[#FF6A00]" />
              Simple Process
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl">
              From checkout to
              <span className="text-[#FF6A00]"> your doorstep.</span>
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              Four simple steps to get your packages home.
            </p>

          </div>

          {/* PROCESS */}
          <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">

            {/* CONNECTING LINE */}
            <div className="absolute left-[12%] right-[12%] top-6 hidden h-px bg-slate-200 lg:block" />

            {PROCESS.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.number}
                  className="group relative"
                >

                  <div className="relative z-10 mb-5 flex size-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#FF6A00] shadow-sm transition-all duration-300 group-hover:border-[#FF6A00]/40 group-hover:bg-[#FFF1E8]">

                    <Icon size={22} strokeWidth={1.8} />

                  </div>

                  <span className="text-[11px] font-bold tracking-widest text-[#FF6A00]">
                    STEP {item.number}
                  </span>

                  <h3 className="mt-1.5 text-lg font-bold text-[#0A1F44]">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-[250px] text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>


      {/* ABOUT SECTION */}
      <section
        id="about"
        className="overflow-hidden bg-white py-14 sm:py-16 lg:py-20"
      >

        <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">

          {/* IMAGE */}
          <div className="relative">

            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-slate-100">

              <Image
                src="/warehouse.png"
                alt="Sorreil logistics warehouse"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44]/30 to-transparent" />

            </div>

            {/* IMAGE LABEL */}
            <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-lg sm:bottom-5 sm:left-5 sm:p-4">

              <div className="flex size-10 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF6A00]">
                <PackageCheck size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#0A1F44]">
                  USA to Jamaica
                </p>
                <p className="text-xs text-slate-500">
                  Shipping made simple
                </p>
              </div>

            </div>

          </div>

          {/* CONTENT */}
          <div className="pt-4 lg:pt-0">

            <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
              <span className="size-2 rounded-full bg-[#FF6A00]" />
              About Sorreil
            </span>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#0A1F44] sm:text-4xl">
              Logistics that puts
              <span className="text-[#FF6A00]"> you first.</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              From warehousing and transportation to final delivery,
              we make shipping from the USA to Jamaica easier.
              Our focus is simple: dependable service, clear updates
              and a smoother shipping experience.
            </p>

            {/* HIGHLIGHTS */}
            <div className="mt-6 space-y-3">

              {[
                'Air, sea and ground shipping options',
                'Convenient package tracking',
                'Delivery to your home or office',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-[#FF6A00]"
                  />

                  <span className="text-sm font-medium text-[#0A1F44]">
                    {item}
                  </span>

                </div>
              ))}

            </div>

            <Button
              asChild
              className="mt-8 h-11 rounded-lg bg-[#0A1F44] px-5 font-semibold text-white shadow-none hover:bg-[#142F58]"
            >
              <Link href="/contact">
                Talk to our team
                <ArrowUpRight className="ml-2 size-4" />
              </Link>
            </Button>

          </div>

        </div>

      </section>


      {/* WHY CHOOSE US */}
      <section className="overflow-hidden bg-[#F8FAFC] py-14 sm:py-16 lg:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* HEADER */}
          <div className="mb-9 max-w-xl">

            <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
              <span className="size-2 rounded-full bg-[#FF6A00]" />
              Why Choose Us
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl">
              Shipping with
              <span className="text-[#FF6A00]"> peace of mind.</span>
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              The essentials for a better shipping experience.
            </p>

          </div>

          {/* FEATURES GRID */}
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">

            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group flex items-start gap-4"
                >

                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#FF6A00] shadow-sm ring-1 ring-slate-200/70 transition-all duration-300 group-hover:bg-[#FF6A00] group-hover:text-white">

                    <Icon size={21} strokeWidth={1.8} />

                  </div>

                  <div className="pt-0.5">

                    <h3 className="text-sm font-bold text-[#0A1F44] sm:text-base">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                      {feature.description}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>
    </>
  );
}

export default Features;
