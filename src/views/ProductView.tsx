'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { badgeOf, categoryArt, getCategory, isListable, localized, productArt, productsInCategory, warrantyDuration, type Product } from '@/lib/catalog';
import { productHeading } from '@/lib/seo';
import { PageHero } from '@/components/ui/PageHero';
import { ProductArt } from '@/components/ui/ProductArt';
import { ProductCard } from '@/components/ui/ProductCard';
import { StockBadge, ProductBadge } from '@/components/ui/Badges';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { OrderPanel } from '@/components/product/OrderPanel';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { GUIDES } from '@/data/guides';
import { PRODUCT_CONTENT } from '@/data/productContent';

/** One labelled fact in the "delivery & activation" card. */
function Fact({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Box
        aria-hidden
        sx={{
          flexShrink: 0,
          width: 40,
          height: 40,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          color: 'primary.main',
          bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)',
        }}
      >
        <Iconify icon={icon} size={20} />
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 0.25 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {children}
        </Typography>
      </Box>
    </Stack>
  );
}

export function ProductView({ product }: { product: Product }) {
  const { locale, t } = useLocale();
  // No plan carries a price, and this is not a quote: the product is pulled
  // from the shop rather than shown at "Prix à confirmer", which asked someone
  // to commit before being told the cost. The page stays reachable for anyone
  // holding the link, and says plainly that it cannot be ordered right now.
  const orderable = isListable(product);
  const category = getCategory(product.category);
  // Three methods now, so a boolean no longer says it. The suffix picks the
  // matching three strings at once, which keeps them from drifting apart.
  const method = product.activationMethod;
  const suffix =
    method === 'own-account'
      ? 'Own'
      : method === 'credentials'
        ? 'Credentials'
        : method === 'download-panel'
          ? 'Panel'
          : 'Gift';
  const methodIcon =
    method === 'own-account'
      ? 'shield'
      : method === 'credentials'
        ? 'play'
        : method === 'download-panel'
          ? 'grid'
          : 'gift';
  // Guides that answer the hesitation this page creates: "can I even pay for
  // this from here?". The link ran only guide -> product before, which is the
  // less useful direction — someone on a product page is the one with the
  // question. Two at most, so the page does not turn into a link farm.
  const guides = GUIDES.filter((g) => g.relatedProduct === product.slug).slice(0, 2);

  const content = PRODUCT_CONTENT[product.slug];
  const related = productsInCategory(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      {/*
        The <h1> is productHeading, not the bare product name: the heading
        carries the phrase the searches take ("<produit> tunisie", "abonnement
        <produit> tunisie"), while the breadcrumb below keeps the short name so
        the trail stays readable.
      */}
      <PageHero
        eyebrow={category ? localized(category.name, locale) : undefined}
        title={productHeading(locale, product)}
        subtitle={localized(product.description, locale)}
        crumbs={[{ label: t('nav.shop'), href: route(locale, 'shop') }, { label: localized(product.name, locale) }]}
      >
        <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
          <StockBadge
            stock={product.stock}
            labels={{ in: t('common.inStock'), out: t('common.outOfStock'), onRequest: t('common.onRequest') }}
          />
          {badgeOf(product) ? (
            <ProductBadge badge={badgeOf(product)} label={t(`common.badges.${badgeOf(product)}`)} />
          ) : null}
        </Stack>
      </PageHero>

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Box
          sx={{
            display: 'grid',
            /* Columns keep the wider gutter; rows take the 32px the left
               column used between its own cards, so splitting it into grid
               cells changes no spacing anywhere. */
            columnGap: { xs: 4, lg: 6 },
            rowGap: 4,
            gridTemplateColumns: { xs: '1fr', lg: orderable ? 'minmax(0, 1fr) 420px' : 'minmax(0, 1fr)' },
            alignItems: 'start',
          }}
        >
          {/*
            * Three cells, not two columns of content, so that a phone reads
            * them in the order that matters: the picture, the price, then
            * everything else. Stacked the old way the first price landed
            * 1782px down — past two full screens on a 390px phone — behind the
            * art, the delivery facts and the three ordering steps. Someone
            * arriving from a search had to scroll twice before learning what
            * the thing costs.
            *
            * The placement below is explicit rather than CSS `order`, so the
            * source order is the reading order on every screen: nothing is
            * shown in one sequence and announced in another.
            *
            * Desktop is untouched: the art sits above the facts in the left
            * column, the panel holds the right one.
            */}
          <Box sx={{ gridColumn: { lg: 1 }, gridRow: { lg: 1 } }}>
            <Reveal>
              <ProductArt
                {...categoryArt(product.category)}
                image={product.image || productArt(product.slug)}
                name={localized(product.name, locale)}
                // Distinct from the H1 just above it, so a screen reader is not
                // told the name twice and Google Images gets the context.
                alt={`${localized(product.name, locale)} — ${t('product.artAlt')}`}
                size="lg"
                fit="contain"
                priority
                style={{ aspectRatio: '1 / 1', borderRadius: 24 }}
              />
            </Reveal>
          </Box>

          {/*
            * The order panel: second on a phone, the right-hand column above lg.
            *
            * It spans both rows rather than sitting in the first. Held to row 1
            * it is the taller of the two cells and stretches that row to its own
            * height, which opened 164px of nothing under the square art on a
            * wide screen. Spanning lets each row take the height of its
            * left-hand cell again, and `alignItems: start` keeps the panel at
            * the top of the span, exactly where it has always been.
            */}
          {orderable ? (
            <Box sx={{ gridColumn: { lg: 2 }, gridRow: { lg: '1 / span 2' } }}>
              <OrderPanel product={product} />

              {/*
                * Who is selling, said on the page itself.
                *
                * Google Safe Browsing flagged the site as a deceptive page.
                * A page that names a brand and asks for the account's e-mail
                * has to say, where the asking happens, that it is not that
                * brand. The same sentence is in the footer, from the same
                * key, so the two cannot drift apart.
                */}
              <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 2 }}>
                {t('product.independence')}
              </Typography>
            </Box>
          ) : null}

          <Stack spacing={4} sx={{ gridColumn: { lg: 1 }, gridRow: { lg: 2 } }}>
            {product.stock === 'out' || !orderable ? (
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
                {t('product.stockOut')}
              </Alert>
            ) : null}

            <Card sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={3}>
                <Fact icon="clock" label={t('product.deliveryTime')}>
                  {localized(product.deliveryTime, locale)}
                  {/* The product's own figure first, then what it is counted
                      from. Without the second line a customer reads "1 to 6
                      hours" as starting when they tap the button, and the wait
                      for the payment to be checked feels like a delay. */}
                  <Typography
                    /* A span, not the default paragraph: Fact already wraps its
                       children in one, and a <p> inside a <p> is invalid HTML.
                       The browser moves it out, the markup stops matching what
                       the server sent, and React fails to hydrate the page. */
                    component="span"
                    variant="body2"
                    sx={{ display: 'block', mt: 0.5, color: 'text.secondary' }}
                  >
                    {t('checkout.delivery')}
                  </Typography>
                </Fact>
                <Divider />
                {/*
                  * Shown only when the product carries one. A guarantee is a
                  * promise, so an absent one says nothing rather than "aucune".
                  */}
                {product.warranty ? (
                  <>
                    <Fact icon="refresh" label={t('product.warranty')}>
                      <Box
                        component="span"
                        sx={{ display: 'block', color: 'text.primary', fontWeight: 600, mb: 0.5 }}
                      >
                        {warrantyDuration(product.warranty, locale)}
                      </Box>
                      {t('product.warrantyText')}
                    </Fact>
                    <Divider />
                  </>
                ) : null}
                <Fact icon={methodIcon} label={t('product.activationMethod')}>
                  <Box component="span" sx={{ display: 'block', color: 'text.primary', fontWeight: 600, mb: 0.5 }}>
                    {t(`product.activation${suffix}`)}
                  </Box>
                  {t(`product.activation${suffix}Text`)}
                </Fact>
                <Divider />
                <Fact icon="lock" label={t('product.whatWeNeed')}>
                  {t(`product.whatWeNeed${suffix}`)}
                </Fact>
              </Stack>
            </Card>

            <Card sx={{ p: { xs: 2.5, md: 3.5 }, bgcolor: 'background.neutral', boxShadow: 'none' }}>
              <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                {t('product.howToOrder')}
              </Typography>
              <Stack component="ol" spacing={1.25} sx={{ m: 0, pl: 2.5 }}>
                {['home.steps.step1.text', 'home.steps.step2.text', 'home.steps.step3.text'].map((k) => (
                  <Typography key={k} component="li" variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(k)}
                  </Typography>
                ))}
              </Stack>
            </Card>

            {category ? (
              <Button
                component={NextLink}
                href={route(locale, 'category', category.slug)}
                color="inherit"
                startIcon={<Iconify icon="arrowRight" size={16} sx={{ transform: 'scaleX(-1)' }} />}
                sx={{ alignSelf: 'flex-start' }}
              >
                {t('product.backToCategory')}
              </Button>
            ) : null}
          </Stack>
        </Box>
      </Container>

      {/*
        The SEO body of the page: what the subscription includes, then the FAQ.
        `included` is absent for a product whose publisher refuses automated
        reading of its own pages — see the note in src/data/productContent.ts.
        The FAQPage markup is emitted by the route, not here: a 'use client'
        view is not read by the metadata pass.
      */}
      {content?.included ? (
        <Container sx={{ pb: { xs: 2, md: 4 } }}>
          <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
            {t('product.includedTitle')}
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760 }}>
            {content.included[locale]}
          </Typography>
        </Container>
      ) : null}

      {content?.faq.length ? (
        <Container sx={{ pb: { xs: 2, md: 4 } }}>
          <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
            {t('product.faqTitle')}
          </Typography>
          <Box sx={{ maxWidth: 760 }}>
            {content.faq.map((item) => (
              <Accordion key={item.q.fr} disableGutters elevation={0} sx={{ bgcolor: 'transparent' }}>
                <AccordionSummary
                  expandIcon={<Iconify icon="arrowRight" size={18} sx={{ transform: 'rotate(90deg)' }} />}
                  /* The question ran the full width of the card and left the
                     arrow nothing, so a long one broke with its "?" alone on
                     the second line. */
                  sx={{ gap: 1.5 }}
                >
                  {/* The accordion wraps its summary in an <h3> of its own, so
                      this stays a span: a heading inside a button inside a
                      heading is invalid, and it listed every question twice in
                      the page outline. Same reasoning as FaqView. */}
                  <Typography component="span" sx={{ fontWeight: 600, fontSize: 16 }}>
                    {item.q[locale]}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography color="text.secondary">{item.a[locale]}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Container>
      ) : null}

      {guides.length ? (
        <Container sx={{ pb: { xs: 2, md: 4 } }}>
          <Box
            sx={{
              p: { xs: 2.5, md: 3 },
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.neutral',
            }}
          >
            <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
              {t('product.guidesTitle')}
            </Typography>
            <Stack spacing={1}>
              {guides.map((g) => (
                <Link
                  key={g.slug}
                  component={NextLink}
                  href={route(locale, 'guides', g.slug)}
                  underline="always"
                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 600 }}
                >
                  <Iconify icon="arrowRight" size={18} />
                  {g.title[locale]}
                </Link>
              ))}
            </Stack>
          </Box>
        </Container>
      ) : null}

      {related.length ? (
        <Box component="section" sx={{ bgcolor: 'background.neutral', py: { xs: 8, md: 12 } }}>
          <Container>
            <SectionHeading align="start" title={t('product.relatedProducts')} />
            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              }}
            >
              {related.map((p) => (
                <ProductCard locale={locale} key={p.id} product={p} />
              ))}
            </Box>
          </Container>
        </Box>
      ) : null}
    </>
  );
}
