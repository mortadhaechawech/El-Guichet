import type { Metadata } from 'next';
import { HowItWorksView } from '@/views/HowItWorksView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { ROUTES } from '@/i18n';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: dict.howItWorks.title,
  description: dict.howItWorks.subtitle,
  pathsByLocale: samePath(ROUTES.howItWorks),
});

export default function Page() {
  return (
    <HowItWorksView />
  );
}
