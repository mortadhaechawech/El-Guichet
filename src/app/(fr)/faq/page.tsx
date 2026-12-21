import type { Metadata } from 'next';
import { FaqView } from '@/views/FaqView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { getFaq } from '@/data/faq';
import { FaqJsonLd } from '@/components/seo/JsonLd';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.faq.title,
  description: dict.faq.subtitle,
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
