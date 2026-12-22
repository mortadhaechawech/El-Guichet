import reviewsJson from '@/data/reviews.json';
import type { Locale } from '@/i18n';

export type Review = {
  id: string;
  /** A first name, or initials. Whatever the customer agreed to. */
  author: string;
  /** Empty when the review is about the service rather than one product. */
  productSlug: string;
  /**
   * The review as the customer wrote it, in one language.
   *
   * Not translated, and deliberately so: rewriting someone's words in two
   * other languages would be putting sentences in their mouth. `lang` says
   * which language it is in, so the page can mark it up correctly.
   */
  text: string;
  lang: Locale;
  /** YYYY-MM-DD. */
  date: string;
  /** Optional link to a screenshot of the original message. */
  screenshot: string;
  hidden: boolean;
};

type ReviewsFile = { externalUrl: string; externalLabel: string; reviews: Review[] };

/** Written by scripts/build-reviews.mjs from content/reviews.json. */
export const REVIEWS_CONTENT = reviewsJson as ReviewsFile;

export const ALL_REVIEWS = REVIEWS_CONTENT.reviews;

/** The ones the site shows, newest first. Empty is the normal state. */
export function visibleReviews(): Review[] {
  return ALL_REVIEWS.filter((r) => !r.hidden);
}

export function hasReviews(): boolean {
  return visibleReviews().length > 0;
}

/** The Trustpilot or Google link, only once it has been filled in. */
export function externalReviewLink(): { url: string; label: string } | null {
  const { externalUrl, externalLabel } = REVIEWS_CONTENT;
  if (!externalUrl) return null;
  return { url: externalUrl, label: externalLabel || 'Voir les avis' };
}
