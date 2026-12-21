import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.legal.privacy.title,
  description: dict.legal.privacy.subtitle,
  pathsByLocale: samePath(ROUTES.privacy),
});

export default function Page() {
  return (
    <LegalView id="privacy" />
  );
}
