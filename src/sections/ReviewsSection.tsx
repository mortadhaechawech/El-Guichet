'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Avatar from '@mui/material/Avatar';
import Link from '@mui/material/Link';
import { useLocale } from '@/components/providers/LocaleProvider';
import { FEATURES } from '@/config';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal, RevealGroup } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';
import { externalReviewLink, visibleReviews, type Review } from '@/lib/reviews';
import { getProduct, localized } from '@/lib/catalog';
import { route, type Locale } from '@/i18n';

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
    <Card
      data-reveal
      sx={{ p: { xs: 2.5, sm: 3 }, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar sx={{ bgcolor: 'action.hover', color: 'var(--eg-accent)', fontWeight: 700, fontSize: 14 }}>
          {initials(review.author)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2">{review.author}</Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
            {when}
          </Typography>
        </Box>
      </Stack>

      {/*
        `lang` and `dir` follow the review, not the page: someone who wrote in
        Arabic is quoted in Arabic on the French page, and a screen reader has
        to know which language to read it in.
      */}
      <Typography
        component="blockquote"
        variant="body2"
        lang={review.lang}
        dir={review.lang === 'ar' ? 'rtl' : 'ltr'}
        sx={{ color: 'text.secondary', flexGrow: 1, m: 0, textAlign: review.lang === 'ar' ? 'end' : 'start' }}
      >
        {review.text}
      </Typography>

      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        {product ? (
          <Link href={route(locale, 'product', product.slug)} variant="caption" sx={{ fontWeight: 600 }}>
            {localized(product.name, locale)}
          </Link>
        ) : null}
        {review.screenshot ? (
          <Link
            href={review.screenshot}
            target="_blank"
            rel="noopener noreferrer"
            variant="caption"
            sx={{ color: 'text.disabled', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
          >
            <Iconify icon="image" size={14} />
            {SHOT_LABEL[locale]}
          </Link>
        ) : null}
      </Stack>
    </Card>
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
export function ReviewsSection() {
  const { t, locale } = useLocale();
  const reviews = visibleReviews();
  const external = externalReviewLink();

  if (!FEATURES.reviews || reviews.length === 0) return null;

  return (
    <Section>
      <SectionHeading title={t('reviews.title')} subtitle={t('reviews.subtitle')} />
      <RevealGroup
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            sm: reviews.length > 1 ? 'repeat(2, 1fr)' : '1fr',
            md: reviews.length > 2 ? 'repeat(3, 1fr)' : `repeat(${reviews.length}, 1fr)`,
          },
          maxWidth: reviews.length === 1 ? 560 : 'none',
          mx: reviews.length === 1 ? 'auto' : 0,
        }}
      >
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} locale={locale} />
        ))}
      </RevealGroup>

      {external ? (
        <Reveal>
          <Stack alignItems="center" sx={{ mt: 4 }}>
            <Button
              variant="outlined"
              color="inherit"
              href={external.url}
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<Iconify icon="external" size={16} />}
            >
              {external.label}
            </Button>
          </Stack>
        </Reveal>
      ) : null}
    </Section>
  );
}
