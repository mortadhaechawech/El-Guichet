import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.legal.terms.title,
  description: dict.legal.terms.subtitle,
  pathsByLocale: samePath(ROUTES.terms),
});

export default function Page() {
  return (
    <LegalView id="terms" />
  );
}
