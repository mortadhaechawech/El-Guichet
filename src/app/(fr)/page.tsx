import type { Metadata } from 'next';
import { HomeView } from '@/views/HomeView';
import { getDictionary } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';
import { SITE } from '@/config';

const dict = getDictionary('fr');

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: `${SITE.name} — ${dict.brand.tagline}`,
  description: dict.home.hero.subtitle,
  pathsByLocale: samePath('/'),
});

export default function Page() {
  return <HomeView />;
}
