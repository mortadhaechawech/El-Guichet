import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { FEATURES } from '@/config';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import { externalReviewLink, visibleReviews, type Review } from '@/lib/reviews';
import { getProduct, localized } from '@/lib/catalog';
import { route, type Locale } from '@/i18n';
import styles from './ReviewsSection.module.css';

const SHOT_LABEL: Record<Locale, string> = { fr: 'Capture', ar: 'الصورة', en: 'Screenshot' };

/** Initials from a first name, or the initials the customer already gave. */
function initials(author: string): string {
  const parts = author.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function ReviewCard({ review, locale }: { review: Review; locale: Locale }) {
  const product = review.productSlug ? getProduct(review.productSlug) : undefined;
  const when = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-TN' : locale, {
    year: 'numeric',
    month: 'long',
  }).format(new Date(`${review.date}T00:00:00Z`));

  return (
    <div className={`eg-surface ${styles.card}`}>
      <div className="eg-row eg-gap-15">
        <span className={styles.avatar}>{initials(review.author)}</span>
        <div style={{ minWidth: 0 }}>
          <p className="eg-subtitle2">{review.author}</p>
          <p className="eg-caption" style={{ color: 'var(--mui-palette-text-disabled)' }}>
            {when}
          </p>
        </div>
      </div>

      {/*
        `lang` and `dir` follow the review, not the page: someone who wrote in
        Arabic is quoted in Arabic on the French page, and a screen reader has
        to know which language to read it in.
      */}
      <blockquote
        className={`eg-body2 eg-dim ${styles.quote}`}
        lang={review.lang}
        dir={review.lang === 'ar' ? 'rtl' : 'ltr'}
        style={{ textAlign: review.lang === 'ar' ? 'end' : 'start' }}
      >
        {review.text}
      </blockquote>

      <div className="eg-row eg-wrap eg-gap-15">
        {product ? (
          <NextLink
            href={route(locale, 'product', product.slug)}
            className={`eg-caption eg-link ${styles.product}`}
          >
            {localized(product.name, locale)}
          </NextLink>
        ) : null}
        {review.screenshot ? (
          <a
            href={review.screenshot}
            target="_blank"
            rel="noopener noreferrer"
            className={`eg-caption ${styles.shot}`}
          >
            <Icon icon="image" size={14} />
            {SHOT_LABEL[locale]}
          </a>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Real reviews, or nothing at all.
 *
 * This used to render a dashed "no reviews yet" placeholder with a button. That
 * was a promise of social proof the site could not keep, and it drew the eye to
 * the one thing missing. With no visible review the component returns null and
 * the home page closes up around it.
 *
 * There is no AggregateRating in the structured data, and there will not be one
 * until there are enough real, rated reviews to average honestly.
 */
export function ReviewsSection({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const reviews = visibleReviews();
  const external = externalReviewLink();

  if (!FEATURES.reviews || reviews.length === 0) return null;

  const cols = reviews.length === 1 ? 'one' : reviews.length === 2 ? 'two' : 'many';

  return (
    <Section>
      <SectionHeading title={t('reviews.title')} subtitle={t('reviews.subtitle')} />
      <div className={`eg-cards eg-reveal-group ${styles[cols]}`}>
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} locale={locale} />
        ))}
      </div>

      {external ? (
        <div className={`eg-reveal ${styles.cta}`}>
          <a
            href={external.url}
            target="_blank"
            rel="noopener noreferrer"
            className="eg-btn eg-btn--outlined"
          >
            {external.label}
            <Icon icon="external" size={16} />
          </a>
        </div>
      ) : null}
    </Section>
  );
}
