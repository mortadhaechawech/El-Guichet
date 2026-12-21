import type { Metadata } from 'next';
import { ContactView } from '@/views/ContactView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.contact.title,
  description: dict.contact.subtitle,
  pathsByLocale: samePath(ROUTES.contact),
});

export default function Page() {
  return (
    <ContactView />
  );
}
