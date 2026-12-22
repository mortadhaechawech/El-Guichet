'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import NextLink from 'next/link';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { ModeToggle } from '@/components/layout/ModeToggle';
import { useAdminAuth } from './AdminAuth';

const SIDEBAR = 268;
const HEADER = { xs: 64, md: 72 };

export const ADMIN_NAV = [
  { href: '/admin/', label: 'Tableau de bord', icon: 'grid' },
  { href: '/admin/produits/', label: 'Produits', icon: 'tag' },
  { href: '/admin/paiements/', label: 'Paiements', icon: 'wallet' },
  { href: '/admin/stats/', label: 'Statistiques', icon: 'chart' },
  { href: '/admin/avis/', label: 'Avis clients', icon: 'star' },
  { href: '/admin/messages/', label: 'Messages clients', icon: 'mail' },
  { href: '/admin/contact/', label: 'Contact', icon: 'whatsapp' },
  { href: '/admin/historique/', label: 'Historique', icon: 'history' },
  { href: '/admin/guide/', label: 'Guide', icon: 'book' },
] as const;

/** Small status pill in the top bar: who is signed in, and can they save. */
function AccountChip() {
  const { status, identity, canWrite } = useAdminAuth();

  if (status === 'checking') {
    return <Chip size="small" variant="outlined" label="Vérification…" sx={{ fontWeight: 600 }} />;
  }
  if (status === 'signed-in') {
    return (
      <Tooltip title={canWrite ? 'Connecté, modifications autorisées' : 'Connecté, mais ce jeton ne peut pas écrire'}>
        <Chip
          size="small"
          color={canWrite ? 'success' : 'warning'}
          icon={<Iconify icon={canWrite ? 'check' : 'warning'} size={14} />}
          label={identity?.login ?? 'connecté'}
          sx={{ fontWeight: 600, maxWidth: { xs: 110, sm: 200 } }}
        />
      </Tooltip>
    );
  }
  return (
    <Chip
      size="small"
      color={status === 'rejected' ? 'error' : 'default'}
      icon={<Iconify icon="lock" size={14} />}
      label="Lecture seule"
      sx={{ fontWeight: 600 }}
    />
  );
}

/**
 * Ends the session, then leaves for the login page.
 *
 * `replace`, not `push`: the dashboard must not sit one Back press away once
 * the session is gone. Together with `Cache-Control: no-store` on every admin
 * route, that is what stops the browser redrawing it from history.
 */
function SignOutButton({ variant }: { variant: 'bar' | 'sidebar' }) {
  const { status, signOut } = useAdminAuth();
  const [leaving, setLeaving] = useState(false);

  if (status !== 'signed-in') return null;

  const leave = async () => {
    setLeaving(true);
    await signOut();
    window.location.replace('/admin/connexion/?raison=deconnexion');
  };

  if (variant === 'bar') {
    return (
      <Tooltip title="Se déconnecter">
        <IconButton onClick={leave} disabled={leaving} aria-label="Se déconnecter" color="inherit" size="small">
          <Iconify icon="logout" size={20} />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <Button
      onClick={leave}
      disabled={leaving}
      color="inherit"
      startIcon={<Iconify icon="logout" size={18} />}
      sx={{ justifyContent: 'flex-start', height: 42, px: 1.5, color: 'text.secondary', fontWeight: 600 }}
    >
      {leaving ? 'Déconnexion…' : 'Se déconnecter'}
    </Button>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname() || '/admin/';
  // `/admin/` would otherwise light up on every child route.
  const isActive = (href: string) => (href === '/admin/' ? pathname === href : pathname.startsWith(href));

  return (
    <Stack component="nav" aria-label="Sections de l'administration" spacing={0.5} sx={{ px: 2 }}>
      {ADMIN_NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <Button
            key={item.href}
            component={NextLink}
            href={item.href}
            onClick={onNavigate}
            color="inherit"
            startIcon={<Iconify icon={item.icon} size={20} />}
            aria-current={active ? 'page' : undefined}
            sx={{
              justifyContent: 'flex-start',
              height: 46,
              px: 1.5,
              borderRadius: 1.5,
              fontWeight: active ? 700 : 600,
              color: active ? 'var(--eg-accent)' : 'text.secondary',
              bgcolor: active ? 'action.selected' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            {item.label}
          </Button>
        );
      })}
    </Stack>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Stack sx={{ height: '100%', pt: 2.5, pb: 2 }}>
      <Typography variant="overline" sx={{ px: 3.5, pb: 1, color: 'text.disabled' }}>
        Administration
      </Typography>
      <NavList onNavigate={onNavigate} />
      <Box sx={{ flexGrow: 1 }} />
      <Divider sx={{ mx: 2, my: 2 }} />
      <Stack sx={{ px: 2 }}>
        <Button
          component="a"
          href="/"
          color="inherit"
          startIcon={<Iconify icon="external" size={18} />}
          sx={{ justifyContent: 'flex-start', height: 42, px: 1.5, color: 'text.secondary', fontWeight: 600 }}
        >
          Voir le site
        </Button>
        <SignOutButton variant="sidebar" />
      </Stack>
      <Typography variant="caption" sx={{ px: 3.5, pt: 1.5, color: 'text.disabled', lineHeight: 1.5 }}>
        Les modifications sont enregistrées dans GitHub et mises en ligne automatiquement.
      </Typography>
    </Stack>
  );
}

/**
 * The admin frame: the storefront's own theme, header treatment and icon set,
 * laid out as a dashboard. The sidebar is permanent from `md` up and a drawer
 * below it, so the whole thing is usable one-handed on a phone.
 */
export function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the drawer whenever the route changes, or it stays over the new page.
  useEffect(() => setOpen(false), [pathname]);

  // The login page is the one admin route without a session, so it gets no
  // sidebar and no account chip: there is no account yet to show.
  if (pathname?.startsWith('/admin/connexion')) return <>{children}</>;

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          height: HEADER,
          justifyContent: 'center',
          bgcolor: 'rgba(var(--mui-palette-background-defaultChannel) / 0.85)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderBottom: (th) => `1px solid ${th.palette.divider}`,
          zIndex: (th) => th.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: '0 !important', height: HEADER, gap: 1, px: { xs: 2, md: 3 } }}>
          <IconButton
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
            color="inherit"
            sx={{ display: { md: 'none' } }}
          >
            <Iconify icon="menu" size={22} />
          </IconButton>

          <Logo locale="fr" href="/admin/" />
          <Chip
            size="small"
            label="admin"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              height: 22,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              fontSize: 11,
            }}
          />

          <Box sx={{ flexGrow: 1 }} />

          <Stack direction="row" spacing={1} alignItems="center">
            <AccountChip />
            <SignOutButton variant="bar" />
            <ModeToggle />
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Permanent rail on desktop. */}
      <Box component="aside" sx={{ width: { md: SIDEBAR }, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>
        <Box
          sx={{
            position: 'fixed',
            top: HEADER.md,
            bottom: 0,
            width: SIDEBAR,
            borderInlineEnd: (th) => `1px solid ${th.palette.divider}`,
            bgcolor: 'background.paper',
            overflowY: 'auto',
          }}
        >
          <SidebarContent />
        </Box>
      </Box>

      {/* Drawer on phones and small tablets. */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { width: SIDEBAR } } }}
        sx={{ display: { md: 'none' } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2 }}>
          <Logo locale="fr" href="/admin/" />
          <IconButton onClick={() => setOpen(false)} aria-label="Fermer le menu">
            <Iconify icon="close" size={20} />
          </IconButton>
        </Stack>
        <Divider />
        <SidebarContent onNavigate={() => setOpen(false)} />
      </Drawer>

      <Box
        component="main"
        id="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: { xs: `${HEADER.xs + 16}px`, md: `${HEADER.md + 24}px` },
          pb: { xs: 6, md: 8 },
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Box sx={{ maxWidth: 1180, mx: 'auto' }}>{children}</Box>
      </Box>
    </Box>
  );
}
