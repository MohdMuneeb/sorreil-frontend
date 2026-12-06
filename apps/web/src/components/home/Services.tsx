
import Link from 'next/link';
import {
  Plane,
  Ship,
  Truck,
  House,
  ArrowUpRight,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

const SERVICES = [
  {
    title: 'Air Freight',
    description: 'Fast and reliable shipping for urgent packages.',
    icon: Plane,
  },
  {
    title: 'Sea Freight',
    description: 'Affordable shipping for large and heavy cargo.',
    icon: Ship,
  },
  {
    title: 'Ground Delivery',
    description: 'Reliable transportation across Jamaica.',
    icon: Truck,
  },
  {
    title: 'Door-to-Door',
    description: 'Get your packages delivered to your doorstep.',
    icon: House,
  },
];

export function Services() {
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-white py-12 sm:py-16 lg:py-12"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">

        {/* SECTION HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div className="max-w-xl">

            <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
              <span className="size-2 rounded-full bg-[#FF6A00]" />
              Our Services
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl">
              Shipping made{' '}
              <span className="text-[#FF6A00]">
                simple.
              </span>
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
              Flexible shipping solutions from the USA to Jamaica.
            </p>

          </div>

          {/* <Link
            href="/shipping-calculator"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#0A1F44] transition-colors duration-200 hover:text-[#FF6A00]"
          >
            Shipping Calculator
            <ArrowUpRight className="size-4" />
          </Link> */}

        </div>

        {/* SERVICES GRID */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">

          {SERVICES.map((service) => {
            const Icon = service.icon;

            return (
              <Card
                key={service.title}
                className="group rounded-xl border border-slate-200 bg-white py-0 shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6A00]/40 hover:shadow-lg hover:shadow-slate-200/60"
              >

                <CardContent className="flex h-full flex-col items-start p-4 sm:p-5">

                  {/* ICON */}
                  <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#FF6A00] transition-all duration-300 group-hover:bg-[#FF6A00] group-hover:text-white">

                    <Icon
                      size={25}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                  </div>

                  {/* TITLE */}
                  <h3 className="text-sm font-bold text-[#0A1F44] sm:text-base">
                    {service.title}
                  </h3>

                  {/* DESCRIPTION */}
                  <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
                    {service.description}
                  </p>

                  {/* BOTTOM ARROW */}
                  <div className="mt-4 flex w-full justify-end border-t border-slate-100 pt-3">

                    <ArrowUpRight
                      size={17}
                      strokeWidth={2}
                      className="text-slate-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FF6A00]"
                      aria-hidden="true"
                    />

                  </div>

                </CardContent>

              </Card>
            );
          })}

        </div>

      </div>
    </section>
  );
}

export default Services;
