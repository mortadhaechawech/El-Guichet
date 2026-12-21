import type { Metadata } from 'next';
import { DesignView } from '@/views/DesignView';
import { buildMetadata, samePath } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  locale: 'fr',
  title: 'Design system',
  description: 'Les jetons et composants du design system elGuichet.',
  pathsByLocale: samePath('/design'),
  noIndex: true,
});

export default function Page() {
  return <DesignView />;
}
