'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { visuallyHidden } from '@mui/utils';
import { useLocale } from '@/components/providers/LocaleProvider';
import { categories, localized, productsInCategory, type Category } from '@/lib/catalog';
import { route } from '@/i18n';
import { PageHero } from '@/components/ui/PageHero';
import { ProductCard } from '@/components/ui/ProductCard';
import { Iconify } from '@/components/ui/Iconify';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';
import { RevealGroup, Reveal } from '@/components/ui/Motion';
import { GUIDES } from '@/data/guides';

/**
 * One category, as its own page.
 *
 * The shop's tabs filter a list in the browser, which is right for someone
 * already on the site and useless for search: `/boutique?c=outils-ia` is the
 * same URL as `/boutique` as far as Google is concerned, so there was nothing
 * to rank for "abonnement IA Tunisie". This page is that missing target — its
 * own H1, its own copy, its own canonical.
 *
 * It also carries the internal links the shop cannot: to the sibling
 * categories, and to the guides that answer the question behind the query.
 */
export function CategoryView({ category }: { category: Category }) {
  const { locale, t } = useLocale();
  const items = productsInCategory(category.id);
  const siblings = categories.filter((c) => c.id !== category.id);
  // What makes this family awkward to pay for from Tunisia, and what that
  // means for the buyer. Written per category rather than shared, because a
  // paragraph that would fit all seven says nothing: region locking only
  // concerns gift cards, a certificate only carries a name in Formation.
  // Categories without copy — TV & IPTV — simply render nothing here.
  const intro = category.intro?.[locale] ?? [];

  // Guides whose related product sits in this category: the reader is on a
  // listing page because they have not decided yet, and the guide is what
  // answers "can I even pay for this from Tunisia?".
  const onThisPage = GUIDES.filter(
    (g) => g.relatedProduct && items.some((p) => p.slug === g.relatedProduct),
  );
  // Topped up with the guides that carry no related product — "payer en
  // dinars en Tunisie" and "la carte technologique". They answer the question
  // behind every category, not one product, yet the rule above could never
  // reach them: one of the two ended up with a single inbound link in the
  // whole site, the weakest page of the lot, while targeting one of the
  // broadest queries. A category with no matching guide used to show none.
  // TV & IPTV is left out of the top-up on the owner's instruction: those
  // pages are to stay exactly as they are, and a block of links is a change
  // like any other. It keeps whatever the product rule gives it, as before.
  const general = category.slug === 'tv-iptv' ? [] : GUIDES.filter((g) => !g.relatedProduct);
  // The cap was two. With a guide now written for every priced product of the
  // AI, design and media categories, two meant most of them had no inbound
  // link from the listing page their product sits on — the one page a reader
  // who has not chosen yet actually lands on. Every product guide of the
  // category is shown, plus the two general ones; the block is a plain stack
  // of links, so six read no worse than two. Categories with no product guide
  // are unaffected, TV & IPTV included: it still resolves to an empty list.
  const related = [...onThisPage, ...general].slice(0, 6);

  return (
    <>
      <PageHero
        eyebrow={t('nav.shop')}
        // The nav label is just the family name; the heading adds the
        // qualifier every Tunisian query carries, without repeating the
        // <title> word for word.
        title={t('category.h1').replace('{name}', localized(category.name, locale))}
        subtitle={localized(category.description, locale)}
        crumbs={[
          { label: t('nav.home'), href: route(locale, 'home') },
          { label: t('nav.shop'), href: route(locale, 'shop') },
          { label: localized(category.name, locale) },
        ]}
      />

      <Container sx={{ py: { xs: 5, md: 7 } }}>
        {intro.length > 0 && (
          <Stack component="section" spacing={2} sx={{ mb: 4, maxWidth: '68ch' }}>
            {intro.map((paragraph) => (
              <Typography key={paragraph.slice(0, 24)} sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                {paragraph}
              </Typography>
            ))}
          </Stack>
        )}

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          {t('category.count').replace('{n}', String(items.length))}
        </Typography>

        <Typography variant="h2" component="h2" sx={visuallyHidden}>
          {localized(category.name, locale)}
        </Typography>

        <RevealGroup
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 3 },
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
          }}
        >
          {items.map((product, i) => (
            <ProductCard locale={locale} key={product.id} product={product} priority={i < 4} />
          ))}
        </RevealGroup>

        <Box sx={{ mt: 5 }}>
          <NoPasswordNote />
        </Box>

        {related.length > 0 && (
          <Box sx={{ mt: { xs: 6, md: 8 } }}>
            <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
              {t('category.guidesTitle')}
            </Typography>
            <Stack spacing={1.5}>
              {related.map((g) => (
                <Reveal key={g.slug}>
                  <Link
                    component={NextLink}
                    href={route(locale, 'guides', g.slug)}
                    underline="always"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 600 }}
                  >
                    <Iconify icon="arrowRight" size={18} />
                    {g.title[locale]}
                  </Link>
                </Reveal>
              ))}
            </Stack>
          </Box>
        )}

        <Box sx={{ mt: { xs: 6, md: 8 } }}>
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
            {t('category.othersTitle')}
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {siblings.map((c) => (
              <Button
                key={c.id}
                component={NextLink}
                href={route(locale, 'category', c.slug)}
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<Iconify icon={c.icon} size={18} />}
                sx={{ borderColor: 'divider' }}
              >
                {localized(c.name, locale)}
              </Button>
            ))}
            <Button
              component={NextLink}
              href={route(locale, 'shop')}
              variant="text"
              size="small"
              endIcon={<Iconify icon="arrowRight" size={18} />}
            >
              {t('category.allProducts')}
            </Button>
          </Stack>
        </Box>
      </Container>
    </>
  );
}
