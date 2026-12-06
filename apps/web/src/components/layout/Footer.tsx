
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

import Image from "next/image";

// Footer navigation configuration.
// Can be replaced with dynamic backend data later.
const footerLinks = [
  {
    title: "Company",
    links: [
      { label: "Services", href: "/services" },
      { label: "Our rates", href: "/rates" },
      { label: "About", href: "/about" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
  },
];

// Centralized business hours.
const workingHours = [
  {
    days: "Mon – Fri",
    time: "8:30 AM – 5:30 PM",
  },
  {
    days: "Saturday",
    time: "9:00 AM – 4:30 PM",
  },
];

// Temporary frontend-only newsletter API.
// Replace this function with the real API call later.
async function subscribeNewsletter() {
  await new Promise((resolve) => setTimeout(resolve, 700));

  return {
    success: true,
    message: "Demo subscription successful!",
  };
}

// Reusable footer navigation component.
function FooterLinks({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={`${title} footer navigation`}>
      <h2 className="mb-5 text-base font-semibold text-white">
        {title}
      </h2>

      <ul className="space-y-3">
        {links.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-flex items-center text-sm
                         leading-relaxed text-white/75
                         transition-colors duration-200
                         hover:text-[#FF6A00]
                         focus-visible:outline-2
                         focus-visible:outline-[#FF6A00]"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Newsletter form with validation and loading state.
function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await subscribeNewsletter();

      if (!response.success) {
        throw new Error(response.message);
      }

      toast.success(response.message);
      setEmail("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section>
      <h2 className="mb-3 text-base font-semibold text-white">
        Newsletter
      </h2>

      <p className="mb-4 text-sm leading-relaxed text-white/75">
        Subscribe for shipping updates, news and offers.
      </p>

      <form
        onSubmit={handleSubmit}
        aria-busy={isLoading}
        className="space-y-2"
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>

        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-[150px] flex-1">
            <Mail
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3
                         top-1/2 -translate-y-1/2 text-gray-500"
            />

            <Input
              id="newsletter-email"
              name="email"
              type="email"
              placeholder="Email address"
              autoComplete="email"
              value={email}
              required
              maxLength={254}
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? "newsletter-error" : undefined
              }
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              className="h-11 w-full rounded-lg border-white/20
                         bg-white pl-10 text-sm text-black
                         placeholder:text-gray-500
                         focus-visible:ring-[#FF6A00]"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 shrink-0 gap-2 rounded-lg
                       bg-[#FF6A00] px-4 font-semibold
                       text-black transition-colors
                       hover:bg-[#E65F00]"
          >
            {isLoading ? (
              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span className="sr-only">Subscribing</span>
              </>
            ) : (
              <>
                Join
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </Button>
        </div>

        {error && (
          <p
            id="newsletter-error"
            role="alert"
            className="text-xs text-red-300"
          >
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

// Reusable working hours component.
function WorkingHours() {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-2
                     text-base font-semibold text-white">
        <Clock3
          size={18}
          className="text-[#FF6A00]"
          aria-hidden="true"
        />
        Working hours
      </h2>

      <dl className="space-y-2.5">
        {workingHours.map(({ days, time }) => (
          <div
            key={days}
            className="flex flex-wrap justify-between
                       gap-x-3 gap-y-1 text-sm"
          >
            <dt className="text-white/75">{days}</dt>
            <dd className="font-medium text-white">{time}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Main public website footer.
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t-4 border-[#FF6A00]
                       bg-[#0A1F44] text-white">
      <div className="mx-auto w-full max-w-7xl
                      px-5 pt-10 sm:px-6 sm:pt-12
                      lg:px-8 lg:pt-16">

        {/* Main responsive footer grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10
                        lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.5fr]
                        lg:gap-8">

          {/* Brand information */}
          <div className="col-span-2 space-y-5 lg:col-span-1">
            <Link href="/" className="inline-flex items-center">
  <Image
    src="/logo.png"
    alt="Surreil Logistics"
    width={200}
    height={60}
    className="h-auto w-[160px] object-contain sm:w-[180px] lg:w-[200px]"
  />
</Link>

            <p className="max-w-xs text-sm leading-7 text-white/75">
              Reliable shipping. Personal service.
              Safe, fast and reliable, to your door.
            </p>

            <div
              className="h-1 w-12 rounded-full bg-[#FF6A00]"
              aria-hidden="true"
            />
          </div>

          {/* Company and legal navigation */}
          {footerLinks.map((section) => (
            <FooterLinks
              key={section.title}
              title={section.title}
              links={section.links}
            />
          ))}

          {/* Newsletter and working hours */}
          <div className="col-span-2 min-w-0 space-y-7
                          lg:col-span-1">
            <NewsletterForm />
            <WorkingHours />
          </div>
        </div>

        {/* Footer separator */}
        <Separator className="mt-10 bg-white/15 lg:mt-12" />

        {/* Copyright section */}
        <div className="flex flex-col items-center
                        justify-between gap-3 py-6
                        text-center sm:flex-row sm:text-left">
          <p className="text-xs leading-relaxed text-white/70">
            © {currentYear} Surreil Logistics.
            All rights reserved.
          </p>

          <p className="text-xs text-white/70">
            Reliable shipping. Personal service.
          </p>
        </div>
      </div>
    </footer>
  );
}
