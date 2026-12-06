import { Container } from '@/components/common/Container';

interface LegalSectionItem {
  heading: string;
  body: string;
}

interface LegalDocumentBodyProps {
  sections: LegalSectionItem[];
}

export function LegalDocumentBody({ sections }: LegalDocumentBodyProps) {
  return (
    <section className="bg-brand-ivory py-14 sm:py-20">
      <Container>
        <div className="max-w-3xl space-y-8 rounded-lg border border-brand-border bg-white p-6 sm:p-10">
          {sections.map((section) => (
            <article key={section.heading} className="space-y-2.5">
              <h2 className="font-heading text-xl font-semibold text-brand-navy">
                {section.heading}
              </h2>
              <p className="text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
