import { setRequestLocale } from 'next-intl/server';
import { AboutSection } from '@/components/sections/AboutSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { FaqSection } from '@/components/sections/FaqSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { InquirySection } from '@/components/sections/InquirySection';
import { PropertyTypesSection } from '@/components/sections/PropertyTypesSection';
import { TrustSection } from '@/components/sections/TrustSection';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <TrustSection />
      <AboutSection />
      <HowItWorksSection />
      <PropertyTypesSection />
      <InquirySection />
      <FaqSection />
      <ContactSection />
    </>
  );
}
