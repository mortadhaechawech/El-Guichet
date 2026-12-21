import type { Metadata } from 'next';
import { GuidesView } from '@/views/GuidesView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.guides.title,
  description: dict.guides.subtitle,
  pathsByLocale: samePath(ROUTES.guides),
});

export default function Page() {
  return (
    <GuidesView />
  );
}
