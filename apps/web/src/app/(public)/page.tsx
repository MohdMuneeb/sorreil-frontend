import { Hero } from '@/components/home/Hero';
import { Services } from '@/components/home/Services';
import { HowItWorks } from '@/components/home/HowItWorks';
import Shopping from '@/components/home/Shopping';
import Route from '@/components/home/Routes';
import Features from '@/components/home/Features';
import Faq from '@/components/home/Faq';
import Footer from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <>
      <Hero />

      <HowItWorks />

      <Services />

      <Shopping />

      <Route />

      <Features />

      <Faq />

    </>
  );
}