'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import NextLink from 'next/link';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import Grow from '@mui/material/Grow';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized, promoProducts } from '@/lib/catalog';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ModeToggle } from './ModeToggle';
import { CartButton } from './CartButton';
import { HeaderSearch } from './HeaderSearch';

const HEADER = { xs: 64, md: 72 };

export function Header() {
  const { locale, t } = useLocale();
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [megaAnchor, setMegaAnchor] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMegaAnchor(null);
  }, [pathname]);

  /*
   * `labelKey` is the menu's own wording, shorter than the page's own title
   * where the full one is long. "Comment ça marche" and "Moyens de paiement"
   * made the French bar overflow at 1440px and wrap onto two lines, while the
   * same bar in English fitted easily. The pages, the breadcrumbs and the
   * footer keep their full titles; only the top bar is abbreviated.
   */
  const links: { key: string; href: string; mega?: boolean; labelKey?: string }[] = [
    /*
     * "Catégories", not "Boutique": this entry opens the category panel, and
     * the button on the right already goes to the shop. Two neighbouring
     * links both reading "Boutique" said nothing about what each one did.
     * The breadcrumbs, the footer and the mobile drawer keep "Boutique",
     * which is the page's own name.
     */
    { key: 'shop', href: route(locale, 'shop'), mega: true, labelKey: 'nav.categories' },
    // Only while something is actually on offer: a "Deals" tab that opens on
    // "no deals at the moment" is a wasted click on every page of the site.
    ...(promoProducts().length ? [{ key: 'promos', href: route(locale, 'promos') }] : []),
    { key: 'howItWorks', href: route(locale, 'howItWorks'), labelKey: 'nav.howItWorksShort' },
    { key: 'payment', href: route(locale, 'payment'), labelKey: 'nav.paymentShort' },
    { key: 'guides', href: route(locale, 'guides') },
    { key: 'faq', href: route(locale, 'faq') },
  ];

  /*
   * The desktop bar drops Guides and FAQ. Both sit in the footer, which is on
   * every page, so the bar was spending two of its few slots on links the
   * reader already has a second route to — and the French bar is the tightest
   * of the three. The mobile drawer keeps them: it is the only menu there, and
   * reaching the footer on a phone means scrolling a whole page first.
   */
  const barLinks = links.filter((l) => l.key !== 'guides' && l.key !== 'faq');

  const isActive = (href: string) => pathname === href || (href !== route(locale, 'home') && pathname.startsWith(href));

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          height: HEADER,
          justifyContent: 'center',
          backdropFilter: scrolled ? 'blur(8px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(8px)' : 'none',
          bgcolor: scrolled ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.8)' : 'transparent',
          borderBottom: (th) => (scrolled ? `1px solid ${th.palette.divider}` : '1px solid transparent'),
          transition: (th) => th.transitions.create(['background-color', 'border-color'], { duration: 200 }),
        }}
      >
        <Container>
          <Toolbar disableGutters sx={{ minHeight: '0 !important', height: HEADER, gap: 1 }}>
            <IconButton
              onClick={() => setOpen(true)}
              aria-label={t('nav.openMenu')}
              color="inherit"
              sx={{ display: { md: 'none' }, mr: 0.5 }}
            >
              <Iconify icon="menu" size={22} />
            </IconButton>

            <Logo locale={locale} />

            {/*
              * First thing after the logo, on the left. It is the one call to
              * action in the bar: at the far right it sat among the language,
              * theme and cart buttons and read as a fourth icon, and even
              * before the search field it was still past the menu. Next to the
              * wordmark it is the first thing after the brand itself.
              *
              * The shop, not WhatsApp. This button used to open WhatsApp with
              * an empty composer, leaving the customer to type the product,
              * the plan and the price themselves. The only WhatsApp order
              * button left is the one on a product page, which carries the
              * whole order.
              */}
            <Button
              variant="contained"
              color="inherit"
              component={NextLink}
              href={route(locale, 'shop')}
              startIcon={<Iconify icon="grid" size={18} />}
              sx={{ display: { xs: 'none', lg: 'inline-flex' }, ml: 2, flexShrink: 0 }}
            >
              {t('nav.viewShop')}
            </Button>

            <Box sx={{ flexGrow: 1 }} />

            <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' }, mr: 1 }}>
              {barLinks.map((l) =>
                l.mega ? (
                  <Button
                    key={l.key}
                    color="inherit"
                    component={NextLink}
                    href={l.href}
                    onMouseEnter={(e) => setMegaAnchor(e.currentTarget)}
                    onFocus={(e) => setMegaAnchor(e.currentTarget)}
                    endIcon={<Iconify icon="chevronDown" size={16} />}
                    aria-haspopup="true"
                    aria-expanded={Boolean(megaAnchor)}
                    sx={{
                      px: 1.5,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      color: isActive(l.href) ? 'text.primary' : 'text.secondary',
                      fontWeight: isActive(l.href) ? 700 : 600,
                    }}
                  >
                    {t(l.labelKey ?? `nav.${l.key}`)}
                  </Button>
                ) : (
                  <Button
                    key={l.key}
                    color="inherit"
                    component={NextLink}
                    href={l.href}
                    sx={{
                      px: 1.5,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      color: isActive(l.href) ? 'text.primary' : 'text.secondary',
                      fontWeight: isActive(l.href) ? 700 : 600,
                    }}
                  >
                    {t(l.labelKey ?? `nav.${l.key}`)}
                  </Button>
                ),
              )}
            </Stack>

            <Stack direction="row" spacing={0.5} alignItems="center">
              <HeaderSearch />
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <LanguageSwitcher />
              </Box>
              <ModeToggle />
              <CartButton />
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Desktop mega-menu listing every category. */}
      <Popper
        open={Boolean(megaAnchor)}
        anchorEl={megaAnchor}
        placement="bottom-start"
        transition
        sx={{ zIndex: (th) => th.zIndex.appBar + 1 }}
        modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
      >
        {({ TransitionProps }) => (
          <Grow {...TransitionProps} timeout={180}>
            <Paper
              onMouseLeave={() => setMegaAnchor(null)}
              sx={{
                p: 2,
                width: 640,
                maxWidth: '90vw',
                borderRadius: 3,
                boxShadow: (th) => th.customShadows.dropdown,
                bgcolor: 'background.paper',
              }}
            >
              <ClickAwayListener onClickAway={() => setMegaAnchor(null)}>
                <Box>
                  <Typography variant="overline" sx={{ color: 'text.secondary', px: 1 }}>
                    {t('nav.categories')}
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 0.5, mt: 1 }}>
                    {categories.map((c) => (
                      <Box
                        key={c.id}
                        component={NextLink}
                        href={route(locale, 'category', c.slug)}
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          alignItems: 'center',
                          p: 1.25,
                          borderRadius: 2,
                          textDecoration: 'none',
                          color: 'text.primary',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                      >
                        <Box
                          aria-hidden
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 1.5,
                            display: 'grid',
                            placeItems: 'center',
                            color: c.accentColor,
                            bgcolor: `color-mix(in srgb, ${c.accentColor} 14%, transparent)`,
                          }}
                        >
                          <Iconify icon={c.icon} size={20} />
                        </Box>
                        <Typography variant="subtitle2">{localized(c.name, locale)}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Divider sx={{ my: 1.5 }} />
                  <Button component={NextLink} href={route(locale, 'shop')} endIcon={<Iconify icon="arrowRight" size={16} />}>
                    {t('nav.allProducts')}
                  </Button>
                </Box>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>

      {/* Mobile drawer. */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { width: 300, px: 2, py: 2.5 } } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Logo locale={locale} />
          <IconButton onClick={() => setOpen(false)} aria-label={t('nav.closeMenu')}>
            <Iconify icon="close" size={20} />
          </IconButton>
        </Stack>
        <Divider sx={{ mb: 1 }} />
        <Stack component="nav" spacing={0.25} sx={{ mb: 2 }}>
          {[{ key: 'home', href: route(locale, 'home') }, ...links, { key: 'contact', href: route(locale, 'contact') }].map(
            (l) => (
              <Button
                key={l.key}
                component={NextLink}
                href={l.href}
                color="inherit"
                sx={{
                  justifyContent: 'flex-start',
                  height: 44,
                  px: 1.5,
                  color: isActive(l.href) ? 'primary.main' : 'text.primary',
                  fontWeight: isActive(l.href) ? 700 : 600,
                }}
              >
                {t(`nav.${l.key}`)}
              </Button>
            ),
          )}
        </Stack>
        <Divider sx={{ mb: 1.5 }} />
        <Typography variant="overline" sx={{ color: 'text.secondary', px: 1.5 }}>
          {t('nav.categories')}
        </Typography>
        <Stack spacing={0.25} sx={{ mb: 2 }}>
          {categories.map((c) => (
            <Button
              key={c.id}
              component={NextLink}
              href={route(locale, 'category', c.slug)}
              color="inherit"
              startIcon={<Iconify icon={c.icon} size={18} />}
              sx={{ justifyContent: 'flex-start', height: 40, px: 1.5, color: 'text.secondary', fontWeight: 500 }}
            >
              {localized(c.name, locale)}
            </Button>
          ))}
        </Stack>
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <LanguageSwitcher />
        </Box>
      </Drawer>
    </>
  );
}
