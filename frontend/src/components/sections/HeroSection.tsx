import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export function HeroSection() {
  const t = useTranslations('hero');

  return (
    <section className="border-b border-brand-border bg-brand-ivory py-14 sm:py-20 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-6 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-green">
              {t('eyebrow')}
            </p>
            <h1 className="font-heading text-4xl font-semibold leading-[1.12] text-brand-navy sm:text-5xl">
              {t('headline')}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-brand-charcoal/85 sm:text-lg">
              {t('supporting')}
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Button asChild size="lg">
                <Link href="/#inquiry-form">
                  {t('primaryCta')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/how-it-works">{t('secondaryCta')}</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-brand-border bg-white shadow-sm">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/hero-building.jpg"
                  alt={t('imageAlt')}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-brand-border bg-white px-6 py-4">
                <div>
                  <p className="font-heading text-sm font-semibold text-brand-navy">
                    {t('captionTitle')}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-charcoal/75">
                    {t('captionText')}
                  </p>
                </div>
                <span
                  className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-gold"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
