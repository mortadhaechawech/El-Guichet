import type { Metadata } from 'next';
import { PaymentView } from '@/views/PaymentView';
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
    title: pageMeta(locale, 'payment').title,
    description: pageMeta(locale, 'payment').description,
    pathsByLocale: samePath(ROUTES.payment),
  });
}

export default function Page() {
  return (
    <PaymentView />
  );
}
