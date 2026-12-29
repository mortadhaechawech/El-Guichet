import type { Metadata } from 'next';
import { CartView } from '@/views/CartView';
import { ROUTES } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

/*
 * noindex: a cart is one visitor's working state, it holds nothing a search
 * result could usefully point at, and to a crawler — which has no localStorage
 * — the page is empty by construction. It is also left out of the sitemap,
 * which lists its routes one by one.
 */
export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'cart').title,
  description: pageMeta('fr', 'cart').description,
  pathsByLocale: samePath(ROUTES.cart),
  noIndex: true,
});

export default function Page() {
  return <CartView />;
}
