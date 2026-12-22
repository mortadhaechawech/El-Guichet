import type { Metadata } from 'next';
import { ContactView } from '@/views/ContactView';
import { PREFIXED_LOCALES, ROUTES, isLocale } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({
    locale,
    title: pageMeta(locale, 'contact').title,
    description: pageMeta(locale, 'contact').description,
    pathsByLocale: samePath(ROUTES.contact),
  });
}

export default function Page() {
  return (
    <ContactView />
  );
}
