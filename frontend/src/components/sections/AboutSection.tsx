import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { RevealBlock } from './RevealBlock';

interface AboutSectionProps {
  showCta?: boolean;
}

export function AboutSection({ showCta = true }: AboutSectionProps) {
  const t = useTranslations('about');

  return (
    <section className="border-b border-brand-border bg-brand-ivory py-16 sm:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <RevealBlock className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-brand-border bg-white shadow-sm">
              <Image
                src="/images/about-architecture.jpg"
                alt={t('imageAlt')}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </RevealBlock>

          <RevealBlock delay={0.08} className="space-y-6 lg:col-span-7">
            <SectionHeading eyebrow={t('eyebrow')} title={t('title')} />
            <div className="space-y-4 text-base leading-relaxed text-brand-charcoal/85">
              <p>{t('paragraph1')}</p>
              <p>{t('paragraph2')}</p>
              <p>{t('paragraph3')}</p>
            </div>
            {showCta ? (
              <div className="pt-2">
                <Button asChild variant="outline">
                  <Link href="/about">
                    {t('cta')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            ) : null}
          </RevealBlock>
        </div>
      </Container>
    </section>
  );
}
