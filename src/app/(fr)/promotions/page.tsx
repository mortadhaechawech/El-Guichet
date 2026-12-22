import type { Metadata } from 'next';
import { PromosView } from '@/views/PromosView';
import { ROUTES } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { promoProducts } from '@/lib/catalog';

export const metadata: Metadata = {
  ...buildMetadata({
    locale: 'fr',
    title: pageMeta('fr', 'promos').title,
    description: pageMeta('fr', 'promos').description,
    pathsByLocale: samePath(ROUTES.promos),
  }),
  // With nothing on offer this is a page about an empty list. It stays
  // reachable — a visitor who bookmarked it should not meet a 404 — but asking
  // Google to index it would be asking for a thin page in the results.
  ...(promoProducts().length ? {} : { robots: { index: false, follow: true } }),
};

export default function Page() {
  return <PromosView />;
}
