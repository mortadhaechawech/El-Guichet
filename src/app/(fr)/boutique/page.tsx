import type { Metadata } from 'next';
import { ShopView } from '@/views/ShopView';
import { ItemListJsonLd } from '@/components/seo/JsonLd';
import { listedProducts, localized } from '@/lib/catalog';
import { absolute } from '@/lib/seo';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES, localizedPath } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'shop').title,
  description: pageMeta('fr', 'shop').description,
  pathsByLocale: samePath(ROUTES.shop),
});

export default function Page() {
  return (
    <>
      <ShopView />
      <ItemListJsonLd
        name={pageMeta('fr', 'shop').title}
        url={absolute(localizedPath('fr', ROUTES.shop))}
        items={listedProducts.map((p) => ({
          name: localized(p.name, 'fr'),
          url: absolute(localizedPath('fr', `${ROUTES.product}/${p.slug}`)),
        }))}
      />
    </>
  );
}
