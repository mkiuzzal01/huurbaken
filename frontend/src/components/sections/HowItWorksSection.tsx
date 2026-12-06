import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { RevealBlock } from './RevealBlock';

const STEP_KEYS = ['step1', 'step2', 'step3', 'step4'] as const;

interface HowItWorksSectionProps {
  showCta?: boolean;
}

export function HowItWorksSection({ showCta = true }: HowItWorksSectionProps) {
  const t = useTranslations('howItWorks');

  return (
    <section className="border-b border-brand-border bg-white py-16 sm:py-24">
      <Container>
        <RevealBlock>
          <SectionHeading
            eyebrow={t('eyebrow')}
            title={t('title')}
            description={t('description')}
            className="mb-12"
          />
        </RevealBlock>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEP_KEYS.map((key, index) => (
            <RevealBlock key={key} delay={index * 0.05}>
              <article className="flex h-full flex-col rounded-lg border border-brand-border bg-brand-ivory/40 p-6">
                <span className="font-heading text-2xl font-semibold text-brand-gold">
                  {t(`steps.${key}.number`)}
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-brand-navy">
                  {t(`steps.${key}.title`)}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal/80">
                  {t(`steps.${key}.description`)}
                </p>
              </article>
            </RevealBlock>
          ))}
        </div>

        {showCta ? (
          <div className="mt-10">
            <Button asChild size="lg">
              <Link href="/#inquiry-form">{t('cta')}</Link>
            </Button>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
