import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/common/PageHeader';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { InquirySection } from '@/components/sections/InquirySection';
import { TrustSection } from '@/components/sections/TrustSection';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  return { title: t('howItWorksTitle') };
}

export default async function HowItWorksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'howItWorks' });

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />
      <HowItWorksSection showCta={false} />
      <TrustSection />
      <InquirySection />
    </>
  );
}
