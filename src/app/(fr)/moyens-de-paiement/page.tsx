import type { Metadata } from 'next';
import { PaymentView } from '@/views/PaymentView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.payment.title,
  description: dict.payment.subtitle,
  pathsByLocale: samePath(ROUTES.payment),
});

export default function Page() {
  return (
    <PaymentView />
  );
}
