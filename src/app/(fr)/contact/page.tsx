import type { Metadata } from 'next';
import { ContactView } from '@/views/ContactView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'contact').title,
  description: pageMeta('fr', 'contact').description,
  pathsByLocale: samePath(ROUTES.contact),
});

export default function Page() {
  return (
    <ContactView />
  );
}
