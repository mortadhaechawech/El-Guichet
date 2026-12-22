import type { Metadata } from 'next';
import { HowItWorksView } from '@/views/HowItWorksView';
import {  } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { ROUTES } from '@/i18n';


export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: pageMeta('fr', 'howItWorks').title,
  description: pageMeta('fr', 'howItWorks').description,
  pathsByLocale: samePath(ROUTES.howItWorks),
});

export default function Page() {
  return (
    <HowItWorksView />
  );
}
