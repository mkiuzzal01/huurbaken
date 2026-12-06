import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AboutSection } from '@/components/sections/AboutSection';
import { InquirySection } from '@/components/sections/InquirySection';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  return { title: t('aboutTitle') };
}

const VALUE_KEYS = ['reliability', 'discretion', 'continuity'] as const;

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('paragraph1')}
      />
      <AboutSection showCta={false} />
      <section className="border-b border-brand-border bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading title={t('valuesTitle')} className="mb-10" />
          <div className="grid gap-6 md:grid-cols-3">
            {VALUE_KEYS.map((key) => (
              <article
                key={key}
                className="rounded-lg border border-brand-border bg-brand-ivory/45 p-6"
              >
                <h3 className="font-heading text-lg font-semibold text-brand-navy">
                  {t(`values.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/80">
                  {t(`values.${key}.description`)}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <InquirySection />
    </>
  );
}
