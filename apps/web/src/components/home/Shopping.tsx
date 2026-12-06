
import Link from 'next/link';
import {
  Link2,
  FileCheck,
  PackageCheck,
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

const STEPS = [
  {
    number: '01',
    title: 'Send us the link',
    description:
      'Share product links, sizes and quantities from your favorite US stores.',
    icon: Link2,
  },
  {
    number: '02',
    title: 'Get your quote',
    description:
      'We verify your order and send an itemized quote for your approval.',
    icon: FileCheck,
  },
  {
    number: '03',
    title: 'We ship it home',
    description:
      'We receive your purchases at our Florida warehouse and deliver to Jamaica.',
    icon: PackageCheck,
  },
];

export function Shopping() {
  return (
    <section
      id="shopping"
      className="relative overflow-hidden bg-[#F8FAFC] py-14 sm:py-16 lg:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">

        {/* SECTION HEADER */}
        <div className="mx-auto mb-12 max-w-2xl text-center">

          <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
            <span className="size-2 rounded-full bg-[#FF6A00]" />
            Shopping Assistance
          </span>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl lg:text-[42px]">
            Want us to shop
            <span className="text-[#FF6A00]"> for you?</span>
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
            Found something in a US store? We can purchase it
            on your behalf and bring it straight to Jamaica.
          </p>

        </div>

        {/* PROCESS TIMELINE */}
        <div className="relative mx-auto max-w-5xl">

          {/* DESKTOP CONNECTING LINE */}
          <div className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-px bg-slate-200 md:block" />

          <div className="grid gap-9 md:grid-cols-3 md:gap-8">

            {STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="group relative flex gap-4 md:flex-col md:items-center md:text-center"
                >

                  {/* MOBILE CONNECTING LINE */}
                  {index !== STEPS.length - 1 && (
                    <div className="absolute bottom-[-36px] left-[27px] top-14 w-px bg-slate-200 md:hidden" />
                  )}

                  {/* STEP ICON */}
                  <div className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-[#FF6A00] shadow-sm transition-all duration-300 group-hover:border-[#FF6A00]/40 group-hover:bg-[#FFF1E8]">

                    <Icon
                      size={25}
                      strokeWidth={1.8}
                    />

                    <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-[#0A1F44] text-[10px] font-bold text-white">
                      {step.number}
                    </span>

                  </div>

                  {/* STEP CONTENT */}
                  <div className="pt-1 md:pt-5">

                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF6A00]">
                      Step {index + 1}
                    </span>

                    <h3 className="mt-1.5 text-lg font-bold text-[#0A1F44]">
                      {step.title}
                    </h3>

                    <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500 md:mx-auto">
                      {step.description}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* BOTTOM CTA */}
        <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-2xl bg-[#0A1F44] px-5 py-6 sm:flex-row sm:px-8">

          <div className="flex items-start gap-3">

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FF8A38]">
              <Check size={21} strokeWidth={2.5} />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">
                Let us handle your shopping.
              </h3>

              <p className="mt-1 text-xs leading-5 text-white/60 sm:text-sm">
                From US checkout to delivery in Jamaica.
              </p>
            </div>

          </div>

          <Button
            asChild
            className="h-11 w-full shrink-0 rounded-lg bg-[#FF6A00] px-5 font-semibold text-white shadow-none transition-colors hover:bg-[#E85D00] sm:w-auto"
          >
            <Link href="/signup">
              Request Shopping Assistance
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>

        </div>

      </div>
    </section>
  );
}

export default Shopping;
