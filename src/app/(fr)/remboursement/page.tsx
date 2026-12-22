import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'refund').title,
  description: pageMeta('fr', 'refund').description,
  pathsByLocale: samePath(ROUTES.refund),
});

export default function Page() {
  return (
    <LegalView id="refund" />
  );
}
