
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import {
  Menu,
  Phone,
  Mail,
  Calculator,
  ArrowUpRight,
} from 'lucide-react';

import { PUBLIC_NAV } from '@/lib/nav';
import { buttonVariants, Button } from '@/components/ui/button';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import { Brand } from './Brand';
import { Container } from './Container';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href;

  function closeMenu() {
    setOpen(false);
  }

  function navigationLinks(mobile = false) {
    return PUBLIC_NAV.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        aria-current={isActive(href) ? 'page' : undefined}
        onClick={closeMenu}
        className={
          mobile
            ? `flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${isActive(href)
              ? 'bg-[#FF6A00]/10 text-[#FF6A00]'
              : 'text-[#0A1F44] hover:bg-gray-100'
            }`
            : `relative flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold transition-colors ${isActive(href)
              ? 'bg-white/10 text-[#FF6A00]'
              : 'text-white/90 hover:bg-white/10 hover:text-white'
            }`
        }
      >
        {label}
      </Link>
    ));
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0A1F44] shadow-md">

      {/* TOP CONTACT BAR */}
      <div className="hidden border-b border-white/10 bg-[#061630] xl:block">
        <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-5 gap-y-1 py-1">

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">

            <a
              href="tel:+18765135193"
              className="flex items-center gap-2 text-xs text-white/80 transition-colors hover:text-white"
            >
              <Phone className="size-3.5 text-[#FF6A00]" />
              +1 (876) 513-5193
            </a>

            <a
              href="mailto:info@sorreillogistics.com"
              className="flex items-center gap-2 text-xs text-white/80 transition-colors hover:text-white"
            >
              <Mail className="size-3.5 text-[#FF6A00]" />
              info@sorreillogistics.com
            </a>

          </div>

          <Link
            href="/shipping-calculator"
            className="flex items-center gap-2 text-xs font-semibold text-white/90 transition-colors hover:text-[#FF6A00]"
          >
            <Calculator className="size-3.5 text-[#FF6A00]" />
            Shipping Calculator
            <ArrowUpRight className="size-3" />
          </Link>

        </Container>
      </div>

      {/* MAIN NAVBAR */}
      <Container className="flex min-h-[72px] items-center justify-between gap-4">

        {/* LOGO */}
        <Brand inverse />

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {navigationLinks()}
        </nav>

        {/* DESKTOP BUTTONS */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">

          <Link
            href="/login"
            className={
              buttonVariants({ variant: 'outline' }) +
              ' !h-10 !rounded-lg !border-white/30 !bg-transparent !px-5 !text-white hover:!border-[#FF6A00] hover:!bg-white/10 hover:!text-white'
            }
          >
            Login
          </Link>

          <Link
            href="/signup"
            className={
              buttonVariants() +
              ' !h-10 !rounded-lg !bg-[#FF6A00] !px-5 !font-semibold !text-white hover:!bg-[#e85d00]'
            }
          >
            Sign up
            <ArrowUpRight className="ml-1 size-4" />
          </Link>

        </div>

        {/* MOBILE MENU */}
        <Sheet open={open} onOpenChange={setOpen}>

          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Open navigation"
              className="size-10 rounded-lg border-white/20 bg-white/5 text-white hover:border-[#FF6A00] hover:bg-[#FF6A00] hover:text-white xl:hidden"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="flex w-full max-w-full flex-col gap-0 bg-white p-0 [&>button]:text-white [&>button]:opacity-100 [&>button]:hover:bg-white/10"
          >


            {/* MOBILE HEADER */}
            <SheetHeader className="border-b border-white/10 bg-[#0A1F44] px-5 py-2 text-left space-y-0">
              <div className="m-0 p-0">
                <Brand inverse />
              </div>

              {/* <SheetTitle className="text-sm font-semibold text-white">
    Navigation Menu
  </SheetTitle> */}
            </SheetHeader>

            {/* NAVIGATION LINKS */}
            <div className="flex-1 overflow-y-auto px-4 py-5">

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1"
              >
                {navigationLinks(true)}
              </nav>

              {/* SHIPPING CALCULATOR */}
              <Link
                href="/shipping-calculator"
                onClick={closeMenu}
                className="mt-4 flex min-h-11 items-center gap-3 rounded-lg bg-[#0A1F44]/5 px-3 text-sm font-semibold text-[#0A1F44] transition-colors hover:bg-[#FF6A00]/10 hover:text-[#FF6A00]"
              >
                <Calculator className="size-4 text-[#FF6A00]" />
                Shipping Calculator
                <ArrowUpRight className="ml-auto size-4" />
              </Link>

            </div>

            {/* MOBILE LOGIN / SIGNUP */}
            <div className="space-y-3 border-t border-gray-100 p-5">

              <Link
                href="/login"
                onClick={closeMenu}
                className="flex h-11 w-full items-center justify-center rounded-lg border border-[#0A1F44]/20 text-sm font-semibold text-[#0A1F44] transition-colors hover:border-[#FF6A00] hover:text-[#FF6A00]"
              >
                Login
              </Link>

              <Link
                href="/signup"
                onClick={closeMenu}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6A00] text-sm font-semibold text-white transition-colors hover:bg-[#e85d00]"
              >
                Sign up
                <ArrowUpRight className="size-4" />
              </Link>

              {/* CONTACT DETAILS */}
              <div className="hidden md:block space-y-2 border-t border-gray-100 pt-4">

                <a
                  href="tel:+18765135193"
                  className="flex items-center gap-2 text-xs text-gray-600"
                >
                  <Phone className="size-3.5 text-[#FF6A00]" />
                  +1 (876) 513-5193
                </a>

                <a
                  href="mailto:info@sorreillogistics.com"
                  className="flex items-center gap-2 text-xs text-gray-600"
                >
                  <Mail className="size-3.5 text-[#FF6A00]" />
                  info@sorreillogistics.com
                </a>

              </div>

            </div>

          </SheetContent>
        </Sheet>

      </Container>
    </header>
  );
}
