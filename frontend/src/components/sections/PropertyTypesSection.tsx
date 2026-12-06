import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { RevealBlock } from './RevealBlock';

const PROPERTY_ITEMS = [
  { key: 'apartment', image: '/images/property-apartment.jpg' },
  { key: 'singleFamily', image: '/images/property-single-family.jpg' },
  { key: 'multiFamily', image: '/images/property-multi-family.jpg' },
  { key: 'investment', image: '/images/property-investment.jpg' },
] as const;

export function PropertyTypesSection() {
  const t = useTranslations('propertyTypes');

  return (
    <section className="border-b border-brand-border bg-brand-ivory py-16 sm:py-24">
      <Container>
        <RevealBlock>
          <SectionHeading
            eyebrow={t('eyebrow')}
            title={t('title')}
            description={t('description')}
            className="mb-12"
          />
        </RevealBlock>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROPERTY_ITEMS.map(({ key, image }, index) => (
            <RevealBlock key={key} delay={index * 0.05}>
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-brand-border bg-white shadow-sm">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={image}
                    alt={t(`items.${key}.imageAlt`)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-heading text-lg font-semibold text-brand-navy">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/80">
                    {t(`items.${key}.description`)}
                  </p>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </Container>
    </section>
  );
}
