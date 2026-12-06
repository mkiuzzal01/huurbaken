import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

/** Generates localized page title metadata from the metadata message namespace. */
export async function buildPageMetadata(
  params: Promise<{ locale: string }>,
  titleKey: string,
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  return { title: t(titleKey) };
}
