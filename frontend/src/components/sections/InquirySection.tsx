import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PropertyInquiryForm } from '@/components/forms/PropertyInquiryForm';

export function InquirySection() {
  const t = useTranslations('inquiryForm');
  const asidePoints = t.raw('asidePoints') as string[];

  return (
    <section
      id="inquiry-form"
      className="scroll-mt-24 border-b border-brand-border bg-white py-16 sm:py-24"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <SectionHeading
              eyebrow={t('eyebrow')}
              title={t('title')}
              description={t('description')}
            />

            <div className="rounded-lg border border-brand-border bg-brand-ivory/65 p-6">
              <h3 className="font-heading text-base font-semibold text-brand-navy">
                {t('asideTitle')}
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-brand-charcoal/85">
                {asidePoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-green"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <PropertyInquiryForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
