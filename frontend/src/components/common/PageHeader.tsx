import { Container } from './Container';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="border-b border-brand-border bg-white py-14 sm:py-20">
      <Container>
        <div className="max-w-3xl space-y-4">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-heading text-3xl font-semibold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="text-base leading-relaxed text-brand-charcoal/85 sm:text-lg">
              {description}
            </p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
