import type { ComponentType } from 'react';
import type { Locale } from '@/i18n';

import ChatGptFr from './payer-chatgpt-plus-en-tunisie.fr.mdx';
import ChatGptAr from './payer-chatgpt-plus-en-tunisie.ar.mdx';
import ChatGptEn from './payer-chatgpt-plus-en-tunisie.en.mdx';
import GiftCardsFr from './cartes-cadeaux-mode-emploi.fr.mdx';
import GiftCardsAr from './cartes-cadeaux-mode-emploi.ar.mdx';
import GiftCardsEn from './cartes-cadeaux-mode-emploi.en.mdx';

/**
 * Guide bodies, keyed by slug then locale.
 *
 * The imports are static on purpose: a dynamic `import()` built from the slug
 * cannot be resolved at build time, and these pages are exported as HTML.
 *
 * To add a guide: write the three MDX files next to this one, add them here,
 * and add the matching entry to `src/data/guides.ts`.
 */
export const GUIDE_BODIES: Record<string, Record<Locale, ComponentType>> = {
  'payer-chatgpt-plus-en-tunisie': { fr: ChatGptFr, ar: ChatGptAr, en: ChatGptEn },
  'cartes-cadeaux-mode-emploi': { fr: GiftCardsFr, ar: GiftCardsAr, en: GiftCardsEn },
};

export function getGuideBody(slug: string, locale: Locale): ComponentType | undefined {
  return GUIDE_BODIES[slug]?.[locale];
}
