import type { Metadata } from 'next';
import { ContactView } from '@/views/ContactView';
import { PREFIXED_LOCALES, ROUTES, getDictionary, isLocale } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.contact.title,
    description: dict.contact.subtitle,
    pathsByLocale: samePath(ROUTES.contact),
  });
}

export default function Page() {
  return (
    <ContactView />
  );
}
