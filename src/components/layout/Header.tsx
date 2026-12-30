'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized, promoProducts } from '@/lib/catalog';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ModeToggle } from './ModeToggle';
import { CartButton } from './CartButton';
import { HeaderSearch } from './HeaderSearch';

/*
 * The two panels the bar opens. Neither is on screen at first paint, so
 * neither belongs in the first load: `ssr: false` keeps them out of the HTML
 * the server sends, and `dynamic` fetches each one the first time it is
 * wanted. Together they take `Drawer`, `Modal`, `Backdrop`, `Portal`,
 * `Popper`, `Grow`, `Paper` and `ClickAwayListener` off the critical path.
 */
const loadMega = () => import('./HeaderMegaMenu');
const loadDrawer = () => import('./HeaderMenuDrawer');
const HeaderMegaMenu = dynamic(() => loadMega().then((m) => m.HeaderMegaMenu), { ssr: false });
const HeaderMenuDrawer = dynamic(() => loadDrawer().then((m) => m.HeaderMenuDrawer), { ssr: false });

const HEADER = { xs: 64, md: 72 };

/**
 * Where the bar becomes a three-part layout.
 *
 * 1024px, written as a media query rather than a theme breakpoint: MUI's own
 * steps are 900 and 1200, and the design is specified at 1024. HeaderSearch
 * carries the same constant, and the two have to agree or the field and the
 * links would swap over at different widths.
 */
const DESKTOP = '@media (min-width:1024px)';

/**
 * Where the three links join the logo.
 *
 * 768px, a step below the search field's 1024: a tablet has room for the menu
 * but not for the menu and a field at once, which is exactly the split the
 * design asks for. The burger stays below 1024 whatever happens, because
 * Guides and FAQ live only in the drawer.
 */
const TABLET = '@media (min-width:768px)';

export function Header() {
  const { locale, t } = useLocale();
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [megaAnchor, setMegaAnchor] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  /*
   * Once a panel has been opened it stays in the tree, so that closing it
   * plays its transition instead of vanishing.
   */
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [megaMounted, setMegaMounted] = useState(false);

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
   * Fetch both panels once the main thread is free.
   *
   * Keeping them out of the first load is the point, but a panel that only
   * starts downloading when it is clicked opens visibly later than one that is
   * already there — about 300ms slower for the drawer, and more for the
   * category panel, which carries Popper's positioning library. An idle
   * callback costs nothing before the page is interactive and has both ready
   * long before anyone reaches the burger. The 4s timeout is the backstop for
   * a thread that never goes quiet.
   */
  useEffect(() => {
    /*
     * Fetch both chunks, then put both panels in the tree closed, which is
     * where the old bar kept them. Downloading alone was not enough: the first
     * open still paid for mounting the component and for Emotion styling it,
     * about a quarter of a second on the category panel. Mounted closed, each
     * opens as quickly as it used to.
     */
    const warm = () => {
      void Promise.all([loadDrawer(), loadMega()]).then(() => {
        setDrawerMounted(true);
        setMegaMounted(true);
      });
    };
    /*
     * Called on `window`, not pulled off it: Chrome throws "Illegal
     * invocation" on a detached `requestIdleCallback`, which would have left
     * both panels to download on the click after all.
     */
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (h: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warm, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(warm, 2000);
    return () => window.clearTimeout(id);
  }, []);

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
          {/*
            * Three groups, left to right: the brand and its menu, the search,
            * then the controls. Before this, the logo sat alone on the left
            * and everything else was pushed against the right edge by a
            * flexGrow spacer, which left 352px of nothing between the logo and
            * « Catégories » on a 1440px screen while the search made do with
            * 150px. The spacer is gone; the search is what grows now.
            *
            * `space-between` with three children, and the middle one flexible,
            * is also what makes this work in Arabic without a single rule of
            * its own: the row reverses with `dir`, so the brand keeps the
            * outer edge and the controls the other, whichever side that is.
            */}
          <Toolbar
            disableGutters
            sx={{
              minHeight: '0 !important',
              height: HEADER,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* The brand, and the menu that belongs with it. */}
            <Stack direction="row" alignItems="center" sx={{ minWidth: 0 }}>
              <Logo locale={locale} />

              {/*
                * 28px here, not 40: the buttons carry 12px of padding of their
                * own, so the gap the eye reads between the wordmark and
                * « Catégories » is 40px. Same arithmetic for the 8px between
                * buttons, which reads as the 32px asked for.
                */}
              <Stack
                direction="row"
                sx={{
                  display: 'none',
                  [TABLET]: { display: 'flex', ml: '12px', gap: 0 },
                  [DESKTOP]: { ml: '28px', gap: '8px' },
                }}
              >
              {barLinks.map((l) =>
                l.mega ? (
                  <Button
                    key={l.key}
                    color="inherit"
                    component={NextLink}
                    href={l.href}
                    onMouseEnter={(e) => {
                      setMegaMounted(true);
                      setMegaAnchor(e.currentTarget);
                    }}
                    onFocus={(e) => {
                      setMegaMounted(true);
                      setMegaAnchor(e.currentTarget);
                    }}
                    endIcon={<Iconify icon="chevronDown" size={16} />}
                    aria-haspopup="true"
                    aria-expanded={Boolean(megaAnchor)}
                    sx={{
                      px: 0.75,
                      [DESKTOP]: { px: 1.5 },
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
                      px: 0.75,
                      [DESKTOP]: { px: 1.5 },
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
            </Stack>

            {/*
              * The search. It takes what is left between the two groups, up to
              * 480px, with 32px clear on either side.
              *
              * Below 1024px it is the magnifier instead, and the box still
              * grows — but pushes to the end, so the icon lands against the
              * controls rather than floating in the middle of an empty bar.
              */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                minWidth: 0,
                justifyContent: 'flex-end',
                [DESKTOP]: { justifyContent: 'center', mx: '32px' },
              }}
            >
              <HeaderSearch />
            </Box>

            {/* Language, theme, cart — and the burger, last, below 1024px. */}
            <Stack direction="row" alignItems="center" sx={{ flexShrink: 0, gap: '16px' }}>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <LanguageSwitcher />
              </Box>
              <ModeToggle />
              <CartButton />
              <IconButton
                /*
                 * The fetch starts on pointer-down, a moment before the click
                 * lands, so the drawer opens at the same speed as before.
                 */
                onPointerDown={() => {
                  void loadDrawer();
                  setDrawerMounted(true);
                }}
                onClick={() => {
                  setDrawerMounted(true);
                  setOpen(true);
                }}
                aria-label={t('nav.openMenu')}
                color="inherit"
                sx={{ display: 'inline-flex', [DESKTOP]: { display: 'none' } }}
              >
                <Iconify icon="menu" size={22} />
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/*
        * Both panels are fetched the first time they are wanted, and both are
        * started on pointer-down so the chunk is already on its way before the
        * click finishes. `mounted` keeps the drawer in the tree once it has
        * been opened, so closing it still animates out.
        */}
      {megaMounted ? <HeaderMegaMenu anchorEl={megaAnchor} onClose={() => setMegaAnchor(null)} /> : null}
      {drawerMounted ? (
        <HeaderMenuDrawer open={open} onClose={() => setOpen(false)} links={links} isActive={isActive} />
      ) : null}
    </>
  );
}
