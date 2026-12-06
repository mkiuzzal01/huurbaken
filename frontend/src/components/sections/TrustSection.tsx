import { Building2, FileCheck2, Handshake, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { RevealBlock } from './RevealBlock';

const TRUST_ITEMS = [
  { key: 'direct', icon: Building2 },
  { key: 'tenancy', icon: ShieldCheck },
  { key: 'consultation', icon: Handshake },
  { key: 'transparent', icon: FileCheck2 },
] as const;

export function TrustSection() {
  const t = useTranslations('trust');

  return (
    <section className="border-b border-brand-border bg-white py-16 sm:py-20">
      <Container>
        <RevealBlock>
          <SectionHeading
            eyebrow={t('eyebrow')}
            title={t('title')}
            className="mb-12"
          />
        </RevealBlock>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ key, icon: Icon }, index) => (
            <RevealBlock key={key} delay={index * 0.05}>
              <article className="flex h-full flex-col rounded-lg border border-brand-border bg-brand-ivory/45 p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md border border-brand-border bg-white text-brand-navy">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-brand-navy">
                  {t(`items.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/80">
                  {t(`items.${key}.description`)}
                </p>
              </article>
            </RevealBlock>
          ))}
        </div>
      </Container>
    </section>
  );
}
