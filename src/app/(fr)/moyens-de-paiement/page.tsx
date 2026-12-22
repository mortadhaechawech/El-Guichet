import type { Metadata } from 'next';
import { PaymentView } from '@/views/PaymentView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'payment').title,
  description: pageMeta('fr', 'payment').description,
  pathsByLocale: samePath(ROUTES.payment),
});

export default function Page() {
  return (
    <PaymentView />
  );
}
