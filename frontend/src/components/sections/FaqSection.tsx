import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQ_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;

export function FaqSection() {
  const t = useTranslations('faq');

  return (
    <section className="border-b border-brand-border bg-brand-ivory py-16 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow={t('eyebrow')}
              title={t('title')}
              description={t('description')}
            />
          </div>

          <div className="lg:col-span-8">
            <div className="rounded-lg border border-brand-border bg-white px-6 sm:px-8">
              <Accordion type="single" collapsible className="w-full">
                {FAQ_KEYS.map((key) => (
                  <AccordionItem key={key} value={key} className="last:border-b-0">
                    <AccordionTrigger>{t(`items.${key}.question`)}</AccordionTrigger>
                    <AccordionContent>{t(`items.${key}.answer`)}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
