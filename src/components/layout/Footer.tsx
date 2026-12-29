'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import IconButton from '@mui/material/IconButton';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route, LOCALES, LOCALE_META } from '@/i18n';
import { categories, localized } from '@/lib/catalog';
import { CONTACT, SITE, SOCIAL, WHATSAPP } from '@/config';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { questionUrl } from '@/lib/order';
import { trackContactClick } from '@/lib/analytics';
import { targetHref } from '@/components/layout/LanguageSwitcher';

export function Footer() {
  const { locale, t, dict } = useLocale();
  const pathname = usePathname() || '/';

  const columns = [
    {
      title: t('footer.shop'),
      links: categories.map((c) => ({ label: localized(c.name, locale), href: route(locale, 'category', c.slug) })),
    },
    {
      title: t('footer.help'),
      links: [
        { label: t('nav.howItWorks'), href: route(locale, 'howItWorks') },
        { label: t('nav.payment'), href: route(locale, 'payment') },
        { label: t('nav.guides'), href: route(locale, 'guides') },
        { label: t('nav.faq'), href: route(locale, 'faq') },
        { label: t('nav.contact'), href: route(locale, 'contact') },
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        { label: t('legal.terms.title'), href: route(locale, 'terms') },
        { label: t('legal.refund.title'), href: route(locale, 'refund') },
        { label: t('legal.privacy.title'), href: route(locale, 'privacy') },
      ],
    },
  ];

  const socials = (Object.entries(SOCIAL) as [string, string | null][]).filter(([, v]) => Boolean(v));

  return (
    <Box component="footer" sx={{ bgcolor: 'background.neutral', pt: { xs: 8, md: 10 }, pb: 4, mt: 'auto' }}>
      <Container>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 5, md: 4 },
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: '1.6fr repeat(3, 1fr)' },
          }}
        >
          <Stack spacing={2.5} sx={{ maxWidth: 360 }}>
            <Logo locale={locale} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('footer.about')}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="whatsapp" size={18} />
              <Link
                href={questionUrl(dict, locale)}
                onClick={() => trackContactClick('footer')}
                target="_blank"
                rel="noopener noreferrer"
                variant="subtitle2"
                dir="ltr"
                sx={{ display: { xs: 'inline-block', md: 'inline' }, py: { xs: 0.75, md: 0 }, color: 'text.primary' }}
              >
                {WHATSAPP.display}
              </Link>
            </Stack>
            {/* The second support channel, next to the first. `dir="ltr"` keeps
                the address readable in Arabic, where the surrounding column is
                right-to-left and would otherwise reorder it around the @. */}
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="mail" size={18} sx={{ color: 'text.secondary' }} />
              <Link
                href={`mailto:${CONTACT.email}`}
                variant="subtitle2"
                dir="ltr"
                sx={{ display: { xs: 'inline-block', md: 'inline' }, py: { xs: 0.75, md: 0 }, color: 'text.primary' }}
              >
                {CONTACT.email}
              </Link>
            </Stack>
            {socials.length ? (
              <Stack direction="row" spacing={0.5}>
                {socials.map(([key, href]) => (
                  <IconButton
                    key={key}
                    component="a"
                    href={href as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    // "facebook" alone reads as a word, not a destination.
                    aria-label={`${SITE.name} — ${key[0].toUpperCase()}${key.slice(1)}`}
                    size="small"
                  >
                    <Iconify icon={key} size={18} />
                  </IconButton>
                ))}
              </Stack>
            ) : null}
          </Stack>

          {columns.map((col) => (
            <Stack key={col.title} spacing={1.5}>
              <Typography variant="subtitle2">{col.title}</Typography>
              {/*
                * Phones get taller links and no gap between them: the text is
                * 18px, which left a 30px target with the gap counted, enough
                * to pass but tight under a thumb. The padding takes each one
                * to 34px and they now touch, so there is no dead strip to
                * miss into. Desktop keeps the compact spacing it had — a
                * mouse does not need the room, and the footer is long.
                */}
              <Stack
                component="ul"
                spacing={{ xs: 0, md: 1 }}
                sx={{ listStyle: 'none', m: 0, p: 0 }}
              >
                {col.links.map((l) => (
                  <Box component="li" key={l.href + l.label}>
                    <Link
                      component={NextLink}
                      href={l.href}
                      variant="body2"
                      sx={{
                        display: { xs: 'inline-block', md: 'inline' },
                        py: { xs: 1, md: 0 },
                        color: 'text.secondary',
                        '&:hover': { color: 'text.primary' },
                      }}
                    >
                      {l.label}
                    </Link>
                  </Box>
                ))}
              </Stack>
            </Stack>
          ))}
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Nominative use: the catalogue names services — no logo of theirs is
            shown anywhere — so the site has to say plainly that it speaks for
            none of them. */}
        <Typography
          variant="caption"
          component="p"
          sx={{ color: 'text.secondary', mb: 2.5, maxWidth: 760, lineHeight: 1.6 }}
        >
          {t('footer.trademarks')}
        </Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            © {new Date().getFullYear()} {SITE.name}. {t('footer.rights')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {SITE.madeBy}
          </Typography>
        </Stack>

        {/* The same page in the other two languages, as plain links.
            The switcher in the header is a MUI menu: its items are anchors,
            but the menu only exists once it is opened, so the served HTML
            held no link at all from one language to another. A crawl of the
            French home reached all 61 French pages and none of the 122 others
            — Arabic and English were left to hreflang and the sitemap, which
            Google treats as hints rather than paths. These three lines give
            each language a way in from every page. */}
        <Stack
          component="nav"
          aria-label={t('common.language')}
          direction="row"
          spacing={2}
          sx={{ mt: 2, flexWrap: 'wrap' }}
        >
          {LOCALES.filter((l) => l !== locale).map((l) => (
            <Link
              key={l}
              component={NextLink}
              href={targetHref(pathname, l)}
              hrefLang={LOCALE_META[l].hreflang}
              lang={LOCALE_META[l].htmlLang}
              variant="caption"
              underline="hover"
              sx={{ display: { xs: 'inline-block', md: 'inline' }, py: { xs: 1, md: 0 }, color: 'text.secondary' }}
            >
              {LOCALE_META[l].nativeLabel}
            </Link>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
