'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function LanguageSwitcher({
  variant = 'light',
  className,
}: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('nav');

  const handleSwitch = (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  const isDarkSurface = variant === 'dark';

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border p-0.5 text-xs font-medium',
        isDarkSurface
          ? 'border-white/20 bg-white/5 text-white/80'
          : 'border-brand-border bg-brand-ivory text-brand-charcoal',
        className,
      )}
      role="group"
      aria-label={t('languageLabel')}
    >
      {(['nl', 'en'] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleSwitch(code)}
            aria-pressed={active}
            className={cn(
              'rounded px-2.5 py-1 uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy',
              active
                ? isDarkSurface
                  ? 'bg-white text-brand-navy'
                  : 'bg-brand-navy text-white'
                : isDarkSurface
                  ? 'text-white/75 hover:text-white'
                  : 'text-brand-charcoal/75 hover:text-brand-navy',
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
