import type { Metadata } from 'next';
import { FaqView } from '@/views/FaqView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { getFaq } from '@/data/faq';
import { FaqJsonLd } from '@/components/seo/JsonLd';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'faq').title,
  description: pageMeta('fr', 'faq').description,
  pathsByLocale: samePath(ROUTES.faq),
});

export default function Page() {
  return (
    <>
      <FaqView />
      <FaqJsonLd items={getFaq('fr')} />
    </>
  );
}
