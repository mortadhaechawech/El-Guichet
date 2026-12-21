import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.legal.refund.title,
  description: dict.legal.refund.subtitle,
  pathsByLocale: samePath(ROUTES.refund),
});

export default function Page() {
  return (
    <LegalView id="refund" />
  );
}
