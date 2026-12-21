import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FaqView } from '@/views/FaqView';
import { PREFIXED_LOCALES, ROUTES, getDictionary, isLocale } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { getFaq } from '@/data/faq';
import { FaqJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.faq.title,
    description: dict.faq.subtitle,
    pathsByLocale: samePath(ROUTES.faq),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <FaqView />
      <FaqJsonLd items={getFaq(locale)} />
    </>
  );
}
