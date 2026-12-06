import { useTranslations } from 'next-intl';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Container } from '@/components/common/Container';
import { SITE_CONFIG } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Footer() {
  const tFooter = useTranslations('footer');
  const tNav = useTranslations('nav');

  return (
    <footer className="border-t border-brand-border bg-brand-navy text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm leading-relaxed text-white/80">
              {tFooter('description')}
            </p>
            <div className="pt-1">
              <LanguageSwitcher variant="dark" />
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-brand-gold">
              {tFooter('navigationTitle')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  {tNav('about')}
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="transition-colors hover:text-white"
                >
                  {tNav('howItWorks')}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-white">
                  {tNav('faq')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  {tNav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-brand-gold">
              {tFooter('legalTitle')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition-colors hover:text-white"
                >
                  {tFooter('privacy')}
                </Link>
              </li>
              <li>
                <Link
                  href="/impressum"
                  className="transition-colors hover:text-white"
                >
                  {tFooter('impressum')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-brand-gold">
              {tFooter('contactTitle')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>{SITE_CONFIG.companyLegalName}</li>
              <li>{SITE_CONFIG.demoAddress}</li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.demoContactEmail}`}
                  className="transition-colors hover:text-white"
                >
                  {SITE_CONFIG.demoContactEmail}
                </a>
              </li>
              <li>{SITE_CONFIG.demoPhone}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 text-xs text-white/70">
          <p>
            © {new Date().getFullYear()} {tFooter('copyright')}
          </p>
        </div>
      </Container>
    </footer>
  );
}
