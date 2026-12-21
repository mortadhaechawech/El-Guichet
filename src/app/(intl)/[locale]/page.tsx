import type { Metadata } from 'next';
import { HomeView } from '@/views/HomeView';
import { getDictionary, isLocale, PREFIXED_LOCALES } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { SITE } from '@/config';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: `${SITE.name} — ${dict.brand.tagline}`,
    description: dict.home.hero.subtitle,
    pathsByLocale: samePath('/'),
  });
}

export default function Page() {
  return <HomeView />;
}
