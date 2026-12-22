import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'privacy').title,
  description: pageMeta('fr', 'privacy').description,
  pathsByLocale: samePath(ROUTES.privacy),
});

export default function Page() {
  return (
    <LegalView id="privacy" />
  );
}
