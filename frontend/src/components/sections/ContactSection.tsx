import { Mail, MapPin, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ContactForm } from '@/components/forms/ContactForm';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';
import { Link } from '@/i18n/navigation';

export function ContactSection() {
  const t = useTranslations('contact');

  return (
    <section className="bg-white py-16 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <SectionHeading
              eyebrow={t('eyebrow')}
              title={t('title')}
              description={t('description')}
            />

            <div className="rounded-lg border border-brand-border bg-brand-ivory/60 p-6">
              <h3 className="font-heading text-base font-semibold text-brand-navy">
                {t('detailsTitle')}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/75">
                {t('detailsNote')}
              </p>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-brand-charcoal/65">
                      {t('emailLabel')}
                    </dt>
                    <dd className="mt-0.5 font-medium text-brand-navy">
                      <a
                        href={`mailto:${SITE_CONFIG.demoContactEmail}`}
                        className="hover:underline"
                      >
                        {SITE_CONFIG.demoContactEmail}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-brand-charcoal/65">
                      {t('phoneLabel')}
                    </dt>
                    <dd className="mt-0.5 font-medium text-brand-navy">
                      {SITE_CONFIG.demoPhone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-brand-charcoal/65">
                      {t('addressLabel')}
                    </dt>
                    <dd className="mt-0.5 text-brand-charcoal">
                      {SITE_CONFIG.demoAddress}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-brand-border bg-brand-navy p-6 text-white">
              <h3 className="font-heading text-base font-semibold text-white">
                {t('ctaTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-white/80">{t('ctaDescription')}</p>
              <div className="mt-4">
                <Button
                  asChild
                  variant="outline"
                  className="border-white/30 bg-white text-brand-navy hover:bg-brand-ivory"
                >
                  <Link href="/#inquiry-form">{t('ctaButton')}</Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-lg border border-brand-border bg-brand-ivory/35 p-6 sm:p-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
