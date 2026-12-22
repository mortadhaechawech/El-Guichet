import type { ComponentType } from 'react';
import type { Locale } from '@/i18n';

import ChatGptFr from './payer-chatgpt-plus-en-tunisie.fr.mdx';
import ChatGptAr from './payer-chatgpt-plus-en-tunisie.ar.mdx';
import ChatGptEn from './payer-chatgpt-plus-en-tunisie.en.mdx';
import GiftCardsFr from './cartes-cadeaux-mode-emploi.fr.mdx';
import GiftCardsAr from './cartes-cadeaux-mode-emploi.ar.mdx';
import GiftCardsEn from './cartes-cadeaux-mode-emploi.en.mdx';
import NetflixFr from './payer-netflix-en-tunisie.fr.mdx';
import NetflixAr from './payer-netflix-en-tunisie.ar.mdx';
import NetflixEn from './payer-netflix-en-tunisie.en.mdx';
import SpotifyFr from './payer-spotify-premium-en-tunisie.fr.mdx';
import SpotifyAr from './payer-spotify-premium-en-tunisie.ar.mdx';
import SpotifyEn from './payer-spotify-premium-en-tunisie.en.mdx';
import CardFr from './carte-technologique-tunisie.fr.mdx';
import CardAr from './carte-technologique-tunisie.ar.mdx';
import CardEn from './carte-technologique-tunisie.en.mdx';
import PayFr from './payer-en-dinars-en-tunisie.fr.mdx';
import PayAr from './payer-en-dinars-en-tunisie.ar.mdx';
import PayEn from './payer-en-dinars-en-tunisie.en.mdx';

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
  'payer-netflix-en-tunisie': { fr: NetflixFr, ar: NetflixAr, en: NetflixEn },
  'payer-spotify-premium-en-tunisie': { fr: SpotifyFr, ar: SpotifyAr, en: SpotifyEn },
  'carte-technologique-tunisie': { fr: CardFr, ar: CardAr, en: CardEn },
  'payer-en-dinars-en-tunisie': { fr: PayFr, ar: PayAr, en: PayEn },
};

export function getGuideBody(slug: string, locale: Locale): ComponentType | undefined {
  return GUIDE_BODIES[slug]?.[locale];
}
