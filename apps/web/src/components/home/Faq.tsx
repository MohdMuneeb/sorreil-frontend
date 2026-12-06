
"use client";

import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I track my package?",
    answer:
      "Enter your tracking number in the tracker at the top of the page, or sign in to view all your shipments in one place.",
  },
  {
    question: "Which shipping method should I choose?",
    answer:
      "Air shipping is ideal for urgent or smaller packages, while sea shipping is perfect for large and heavy shipments. Our team can help you choose the best option.",
  },
  {
    question: "Is home delivery really free?",
    answer:
      "Yes! Home or office delivery anywhere in Jamaica is included with your shipment. No hidden delivery charges.",
  },
  {
    question: "Can I insure my package?",
    answer:
      "Absolutely! You can add insurance to your shipment during the booking process for extra peace of mind.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="bg-background py-20 sm:py-16">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">

        {/* Section Header */}
        <div className="mb-10 text-center sm:mb-12">
          <span className="mb-3 inline-block text-sm font-semibold tracking-wide text-primary">
            FAQ
          </span>

          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Questions, answered.
          </h2>

          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
            Everything you need to know about shipping with us.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="rounded-2xl border border-border bg-card px-5 shadow-sm sm:px-7">
          <Accordion
            type="single"
            collapsible
            defaultValue="item-0"
            className="w-full"
          >
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-b border-border last:border-0"
              >
                <AccordionTrigger className="py-5 text-left text-sm font-semibold text-foreground hover:no-underline hover:text-primary sm:text-base">
                  {faq.question}
                </AccordionTrigger>

                <AccordionContent className="pb-5 text-sm leading-7 text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Support CTA */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Still have questions?{" "}
            <Link
              href="/contact"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Contact our support team
            </Link>
          </p>
        </div>

      </div>
    </section>
  );
}
