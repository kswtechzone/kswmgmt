import { Header } from '@/components/layout/header';
import { Hero } from '@/components/marketing/hero';
import { FeaturesGrid } from '@/components/marketing/features-grid';
import { Testimonials } from '@/components/marketing/testimonials';
import { PricingCards } from '@/components/marketing/pricing-cards';
import { CTASection } from '@/components/marketing/cta-section';
import { FAQAccordion } from '@/components/marketing/faq-accordion';
import { Footer } from '@/components/layout/footer';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <FeaturesGrid />
        <Testimonials />
        <PricingCards />
        <CTASection />
        <FAQAccordion />
      </main>
      <Footer />
    </>
  );
}
