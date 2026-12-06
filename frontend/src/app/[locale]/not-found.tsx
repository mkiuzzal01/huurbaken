import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default function NotFoundPage() {
  const t = useTranslations('common');

  return (
    <section className="py-24">
      <Container>
        <div className="mx-auto max-w-lg rounded-lg border border-brand-border bg-white p-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
            404
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-brand-navy">
            {t('notFoundTitle')}
          </h1>
          <p className="mt-3 text-sm text-brand-charcoal/80">
            {t('notFoundDescription')}
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/">{t('backToHome')}</Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
