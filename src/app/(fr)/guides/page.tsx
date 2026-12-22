import type { Metadata } from 'next';
import { GuidesView } from '@/views/GuidesView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'guides').title,
  description: pageMeta('fr', 'guides').description,
  pathsByLocale: samePath(ROUTES.guides),
});

export default function Page() {
  return (
    <GuidesView />
  );
}
