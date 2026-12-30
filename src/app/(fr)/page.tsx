import type { Metadata } from 'next';
import { HomeView } from '@/views/HomeView';
import { WebSiteJsonLd } from '@/components/seo/JsonLd';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'home').title,
  description: pageMeta('fr', 'home').description,
  pathsByLocale: samePath('/'),
});

export default function Page() {
  return (
    <>
      <HomeView locale="fr" />
      <WebSiteJsonLd locale="fr" />
    </>
  );
}
