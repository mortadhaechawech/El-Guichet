import type { Metadata } from 'next';
import { PaymentView } from '@/views/PaymentView';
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
    title: dict.payment.title,
    description: dict.payment.subtitle,
    pathsByLocale: samePath(ROUTES.payment),
  });
}

export default function Page() {
  return (
    <PaymentView />
  );
}
