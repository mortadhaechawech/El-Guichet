'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '@/i18n';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import { visuallyHidden } from '@mui/utils';
import { useLocale } from '@/components/providers/LocaleProvider';
import { categories, fromPrice, listedProducts, localized, type Product } from '@/lib/catalog';
import { PageHero } from '@/components/ui/PageHero';
import { ProductCard } from '@/components/ui/ProductCard';
import { Iconify } from '@/components/ui/Iconify';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';

type SortKey = 'popular' | 'priceAsc' | 'priceDesc' | 'nameAsc';

/** Products are ordered by hand in the JSON, so "popular" is that order. */
const BASE_ORDER = new Map(listedProducts.map((p, i) => [p.id, i]));

function sortProducts(list: Product[], key: SortKey, locale: Locale): Product[] {
  const out = [...list];
  if (key === 'nameAsc') return out.sort((a, b) => localized(a.name, locale).localeCompare(localized(b.name, locale), locale));
  if (key === 'priceAsc' || key === 'priceDesc') {
    // Products with no published price always sort last, whichever direction.
    return out.sort((a, b) => {
      const pa = fromPrice(a);
      const pb = fromPrice(b);
      if (pa === null && pb === null) return (BASE_ORDER.get(a.id) ?? 0) - (BASE_ORDER.get(b.id) ?? 0);
      if (pa === null) return 1;
      if (pb === null) return -1;
      return key === 'priceAsc' ? pa - pb : pb - pa;
    });
  }
  return out.sort((a, b) => (BASE_ORDER.get(a.id) ?? 0) - (BASE_ORDER.get(b.id) ?? 0));
}

/**
 * The catalogue.
 *
 * Every product is in the pre-rendered HTML; the tabs, search box and sort menu
 * narrow that list in the browser. There is no fetch and no loading state, so
 * the page is complete before any JavaScript runs.
 */
export function ShopView() {
  const { locale, t } = useLocale();
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');

  // Two query parameters are honoured, read once mounted rather than at render
  // time so the static HTML stays complete:
  //   ?c=<slug>  kept working for links made before the category pages existed
  //   ?q=<text>  the WebSite SearchAction in our JSON-LD advertises this URL
  //              to Google, so it has to be a search that really runs.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('c');
    if (c && categories.some((cat) => cat.slug === c)) setCategory(c);
    const q = params.get('q');
    if (q) setQuery(q);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale);
    const filtered = listedProducts.filter((p) => {
      const cat = categories.find((c) => c.id === p.category);
      if (category !== 'all' && cat?.slug !== category) return false;
      if (!q) return true;
      return (
        localized(p.name, locale).toLocaleLowerCase(locale).includes(q) ||
        localized(p.description, locale).toLocaleLowerCase(locale).includes(q) ||
        (cat ? localized(cat.name, locale).toLocaleLowerCase(locale).includes(q) : false)
      );
    });
    return sortProducts(filtered, sort, locale);
  }, [category, query, sort, locale]);

  const dirty = category !== 'all' || query !== '' || sort !== 'popular';

  const reset = () => {
    setCategory('all');
    setQuery('');
    setSort('popular');
  };

  return (
    <>
      <PageHero title={t('shop.title')} subtitle={t('shop.subtitle')} crumbs={[{ label: t('nav.shop') }]} />

      <Container sx={{ py: { xs: 4, md: 6 } }}>
        {/* Controls */}
        <Stack spacing={2.5} sx={{ mb: 4 }}>
          <Tabs
            value={category}
            onChange={(_, v: string) => setCategory(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={t('nav.categories')}
          >
            <Tab value="all" label={t('shop.all')} />
            {categories.map((c) => (
              <Tab key={c.id} value={c.slug} label={localized(c.name, locale)} />
            ))}
          </Tabs>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              fullWidth
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              label={t('shop.search')}
              placeholder={t('shop.searchPlaceholder')}
              type="search"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="search" size={20} sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setQuery('')} aria-label={t('common.close')}>
                        <Iconify icon="close" size={16} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />
            <TextField
              select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              label={t('shop.sort')}
              sx={{ minWidth: { sm: 220 } }}
            >
              {(['popular', 'priceAsc', 'priceDesc', 'nameAsc'] as const).map((k) => (
                <MenuItem key={k} value={k}>
                  {t(`shop.sortBy.${k}`)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center" sx={{ minHeight: 32 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }} aria-live="polite">
              {t('shop.results', { count: visible.length })}
            </Typography>
            {dirty ? (
              <Button size="small" color="inherit" onClick={reset} startIcon={<Iconify icon="refresh" size={16} />}>
                {t('shop.resetFilters')}
              </Button>
            ) : null}
          </Stack>
        </Stack>

        {/* Grid */}
        <Typography variant="h2" component="h2" sx={visuallyHidden}>
          {t('shop.resultsHeading')}
        </Typography>

        {visible.length ? (
          <Box
            sx={{
              display: 'grid',
              gap: 2.5,
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            }}
          >
            {visible.map((p, i) => (
              <ProductCard locale={locale} key={p.id} product={p} priority={i < 4} />
            ))}
          </Box>
        ) : (
          <Stack spacing={2} alignItems="center" sx={{ py: 8, textAlign: 'center' }}>
            <Iconify icon="search" size={40} sx={{ color: 'text.disabled' }} />
            <Typography variant="h6">{t('shop.noResults')}</Typography>
            <Button variant="outlined" color="inherit" onClick={reset}>
              {t('shop.resetFilters')}
            </Button>
          </Stack>
        )}

        <NoPasswordNote sx={{ mt: 5 }} />
      </Container>
    </>
  );
}
