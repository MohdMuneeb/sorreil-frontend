
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Plane,
  Ship,
  ArrowUpRight,
  MapPin,
  Clock3,
  CheckCircle2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

const ROUTES = {
  air: {
    title: 'By Air',
    subtitle: 'Fast & efficient shipping',
    description:
      'For packages that need to get home sooner. Our frequent flights connect the USA to Jamaica throughout the week.',
    frequency: '3–5 departures weekly',
    benefit: 'Ideal for urgent packages',
    icon: Plane,
    path: 'M 145 195 C 245 35, 430 45, 590 245',
    points: [145, 195, 255, 100, 420, 100, 590, 245],
    color: '#FF6A00',
  },
  sea: {
    title: 'By Sea',
    subtitle: 'Smart shipping for larger cargo',
    description:
      'A practical option for larger and heavier shipments. Our scheduled sailings bring your cargo safely to Jamaica.',
    frequency: 'Weekly scheduled sailings',
    benefit: 'Ideal for large shipments',
    icon: Ship,
    path: 'M 145 195 C 250 300, 430 330, 590 245',
    points: [145, 195, 255, 265, 420, 300, 590, 245],
    color: '#FF6A00',
  },
};

export function Route() {
  const [mode, setMode] = useState<'air' | 'sea'>('air');

  const current = ROUTES[mode];
  const Icon = current.icon;

  return (
    <section
      id="calculator"
      className="overflow-hidden bg-white py-14 sm:py-16 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">

        {/* SECTION HEADER */}
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div className="max-w-2xl">

            <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF6A00]">
              <span className="size-2 rounded-full bg-[#FF6A00]" />
              Our Shipping Routes
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] sm:text-4xl lg:text-[42px]">
              Your packages,
              <span className="text-[#FF6A00]"> on their way.</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              See how we connect our Florida warehouse to your
              destination in Jamaica.
            </p>

          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <MapPin className="size-4 text-[#FF6A00]" />
            USA to Jamaica
          </div>

        </div>

        {/* INTERACTIVE ROUTE PANEL */}
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[1.65fr_0.85fr]">

          {/* MAP AREA */}
          <div className="relative min-h-[270px] overflow-hidden bg-[#EDF4FA] sm:min-h-[340px] lg:min-h-[400px]">

            {/* BACKGROUND DECORATION */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.35]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(10,31,68,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(10,31,68,0.07) 1px, transparent 1px)',
                backgroundSize: '34px 34px',
              }}
            />

            {/* MAP TOP LABEL */}
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur-sm sm:left-6 sm:top-6">
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A1F44] sm:text-xs">
                Shipping route
              </span>
            </div>

            {/* MAP */}
            <svg
              viewBox="0 0 760 390"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label={`Illustrative ${mode} shipping route from Florida, USA to Jamaica`}
            >

              <defs>
                <linearGradient id="routeGlow" x1="0" x2="1">
                  <stop offset="0%" stopColor="#FF6A00" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#FF6A00" stopOpacity="0.8" />
                </linearGradient>

                <filter id="softShadow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>
              </defs>

              {/* LAND SHAPES - STYLIZED MAP */}
              <g fill="#D4E2D9" stroke="#C5D8CC" strokeWidth="1.5">

                {/* SOUTH EASTERN USA */}
                <path d="M 35 30 L 145 25 L 230 45 L 275 95 L 265 135 L 240 175 L 215 200 L 190 175 L 165 130 L 125 105 L 80 100 L 35 75 Z" />

                {/* FLORIDA */}
                <path d="M 215 145 L 245 140 L 267 165 L 265 210 L 250 245 L 238 230 L 232 195 Z" />

                {/* CUBA */}
                <path d="M 330 275 Q 400 245 485 265 L 505 280 Q 430 295 350 290 Z" />

                {/* HISPANIOLA */}
                <path d="M 525 265 L 595 258 L 625 272 L 610 286 L 540 282 Z" />

                {/* JAMAICA */}
                <path d="M 520 320 Q 555 310 585 320 L 570 331 L 535 332 Z" />

                {/* CENTRAL AMERICA */}
                <path d="M 235 315 L 275 305 L 310 320 L 295 345 L 260 350 Z" />

              </g>

              {/* LOCATION POINTS */}
              <g>
                <circle cx="145" cy="195" r="14" fill="#0A1F44" opacity="0.08" />
                <circle cx="145" cy="195" r="6" fill="#0A1F44" />
                <circle cx="590" cy="325" r="17" fill="#FF6A00" opacity="0.12" />
                <circle cx="590" cy="325" r="7" fill="#FF6A00" />
              </g>

              {/* ROUTE GLOW */}
              <motion.path
                key={`glow-${mode}`}
                d={current.path}
                fill="none"
                stroke="url(#routeGlow)"
                strokeWidth="11"
                strokeLinecap="round"
                filter="url(#softShadow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />

              {/* MAIN ROUTE */}
              <motion.path
                key={`route-${mode}`}
                d={current.path}
                fill="none"
                stroke="#FF6A00"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={mode === 'air' ? '7 8' : 'none'}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
              />

              {/* MOVING SHIPMENT MARKER */}
              <motion.g
                key={`marker-${mode}`}
                initial={{
                  x: 145,
                  y: 195,
                  opacity: 0,
                }}
                animate={{
                  x: current.points.filter((_, i) => i % 2 === 0),
                  y: current.points.filter((_, i) => i % 2 === 1),
                  opacity: 1,
                }}
                transition={{
                  duration: 5,
                  ease: 'linear',
                  repeat: Infinity,
                  repeatType: 'loop',
                }}
              >
                <circle r="13" fill="#FF6A00" opacity="0.16" />
                <circle r="6" fill="#FF6A00" stroke="white" strokeWidth="2" />
              </motion.g>

              {/* FLORIDA LABEL */}
              <g>
                <rect x="72" y="220" width="115" height="29" rx="7" fill="white" opacity="0.95" />
                <text
                  x="129"
                  y="239"
                  textAnchor="middle"
                  fill="#0A1F44"
                  fontSize="12"
                  fontWeight="700"
                >
                  Florida, USA
                </text>
              </g>

              {/* JAMAICA LABEL */}
              <g>
                <rect x="545" y="345" width="92" height="28" rx="7" fill="white" opacity="0.95" />
                <text
                  x="591"
                  y="363"
                  textAnchor="middle"
                  fill="#0A1F44"
                  fontSize="12"
                  fontWeight="700"
                >
                  Jamaica
                </text>
              </g>

            </svg>

            {/* MAP BOTTOM LABEL */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg border border-white/70 bg-white/85 px-3 py-2 backdrop-blur-sm sm:bottom-6 sm:left-6">
              <Icon className="size-4 text-[#FF6A00]" />
              <span className="text-xs font-semibold text-[#0A1F44]">
                {current.title} route
              </span>
            </div>

          </div>

          {/* ROUTE DETAILS */}
          <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-9">

            {/* ROUTE SWITCHER */}
            <div className="mb-7 inline-flex w-fit items-center gap-1 rounded-xl bg-slate-100 p-1">

              <button
                type="button"
                onClick={() => setMode('air')}
                aria-pressed={mode === 'air'}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-300 ${
                  mode === 'air'
                    ? 'bg-white text-[#0A1F44] shadow-sm'
                    : 'text-slate-500 hover:text-[#0A1F44]'
                }`}
              >
                <Plane className="size-4" />
                Air
              </button>

              <button
                type="button"
                onClick={() => setMode('sea')}
                aria-pressed={mode === 'sea'}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-300 ${
                  mode === 'sea'
                    ? 'bg-white text-[#0A1F44] shadow-sm'
                    : 'text-slate-500 hover:text-[#0A1F44]'
                }`}
              >
                <Ship className="size-4" />
                Sea
              </button>

            </div>

            {/* ANIMATED DETAILS */}
            <AnimatePresence mode="wait">

              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >

                <span className="text-xs font-bold uppercase tracking-widest text-[#FF6A00]">
                  {current.subtitle}
                </span>

                <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0A1F44]">
                  {current.title} Freight
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {current.description}
                </p>

                {/* DETAILS */}
                <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF6A00]">
                      <Clock3 className="size-4" />
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-400">
                        Schedule
                      </p>
                      <p className="text-sm font-semibold text-[#0A1F44]">
                        {current.frequency}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF6A00]">
                      <CheckCircle2 className="size-4" />
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-400">
                        Best for
                      </p>
                      <p className="text-sm font-semibold text-[#0A1F44]">
                        {current.benefit}
                      </p>
                    </div>
                  </div>

                </div>

              </motion.div>

            </AnimatePresence>

            {/* CTA */}
            <Button
              asChild
              className="mt-7 h-11 w-full rounded-lg bg-[#FF6A00] font-semibold text-white shadow-none transition-all hover:bg-[#E85D00]"
            >
              <Link href="/signup">
                Book {mode === 'air' ? 'Air' : 'Sea'} Freight
                <ArrowUpRight className="ml-2 size-4" />
              </Link>
            </Button>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Illustrative route · Not a live shipment tracker
            </p>

          </div>

        </div>

      </div>
    </section>
  );
}

export default Route;
