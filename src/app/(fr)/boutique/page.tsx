import type { Metadata } from 'next';
import { ShopView } from '@/views/ShopView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.shop.title,
  description: dict.shop.subtitle,
  pathsByLocale: samePath(ROUTES.shop),
});

export default function Page() {
  return (
    <ShopView />
  );
}
