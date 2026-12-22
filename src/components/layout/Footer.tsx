'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import IconButton from '@mui/material/IconButton';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized } from '@/lib/catalog';
import { SITE, SOCIAL, WHATSAPP } from '@/config';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { questionUrl } from '@/lib/order';
import { trackContactClick } from '@/lib/analytics';

export function Footer() {
  const { locale, t, dict } = useLocale();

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
                sx={{ color: 'text.primary' }}
              >
                {WHATSAPP.display}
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
                    aria-label={key}
                    size="small"
                  >
                    <Iconify icon={key} size={18} />
                  </IconButton>
                ))}
              </Stack>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('footer.noSocial')}
              </Typography>
            )}
          </Stack>

          {columns.map((col) => (
            <Stack key={col.title} spacing={1.5}>
              <Typography variant="subtitle2">{col.title}</Typography>
              <Stack component="ul" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {col.links.map((l) => (
                  <Box component="li" key={l.href + l.label}>
                    <Link
                      component={NextLink}
                      href={l.href}
                      variant="body2"
                      sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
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

        {/* Nominative use: the catalogue names services and shows the logos of
            the ones whose owners allow it, so the site has to say plainly that
            it speaks for none of them. */}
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
      </Container>
    </Box>
  );
}
