'use client';

import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { useCatalogue } from '@/components/admin/useCatalogue';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { ALL_PAYMENT_METHODS, methodListText } from '@/lib/payments';
import { Iconify } from '@/components/ui/Iconify';
import { fromPrice } from '@/lib/catalog';
import { lastCatalogueChange } from '@/lib/github';

function KpiCard({
  label,
  value,
  hint,
  icon,
  tone = 'primary',
  href,
  loading,
  span,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: string;
  tone?: 'primary' | 'warning' | 'success' | 'info';
  href?: string;
  loading?: boolean;
  span?: boolean;
}) {
  return (
    <Card
      sx={{
        p: { xs: 2, sm: 2.5 },
        height: '100%',
        gridColumn: span ? { xs: '1 / -1', lg: 'auto' } : undefined,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        ...(href
          ? {
              textDecoration: 'none',
              color: 'inherit',
              transition: (th) => th.transitions.create(['box-shadow', 'transform'], { duration: 200 }),
              '&:hover': { boxShadow: (th) => th.customShadows.z20, transform: 'translateY(-3px)' },
              '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
            }
          : {}),
      }}
      {...(href ? { component: NextLink, href } : {})}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
        <Box
          aria-hidden
          sx={{
            width: 38,
            height: 38,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            color: `${tone}.main`,
            bgcolor: (th) => `rgba(${th.palette[tone].mainChannel} / 0.14)`,
          }}
        >
          <Iconify icon={icon} size={20} />
        </Box>
      </Stack>
      {loading ? (
        <Skeleton variant="text" width={90} height={44} />
      ) : (
        <Typography variant="h3" sx={{ fontSize: { xs: 28, sm: 32 }, lineHeight: 1.2 }}>
          {value}
        </Typography>
      )}
      {hint ? (
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 'auto' }}>
          {hint}
        </Typography>
      ) : null}
    </Card>
  );
}

export function DashboardView() {
  const { status } = useAdminAuth();
  const { items, loading, source, notice, reload } = useCatalogue();
  const [lastChange, setLastChange] = useState<string | null>(null);

  // Signed out there is no way to read the repository — /api/gh answers 401 —
  // so asking is a wasted request and a console error on a page that is
  // behaving correctly. The card shows a dash until you sign in.
  useEffect(() => {
    if (status !== 'signed-in') {
      setLastChange(null);
      return;
    }
    let cancelled = false;
    lastCatalogueChange()
      .then((date) => {
        if (!cancelled) setLastChange(date);
      })
      .catch(() => {
        /* the dashboard simply shows a dash */
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  const total = items.length;
  const hidden = items.filter((i) => i.product.hidden).length;
  const noPrice = items.filter((i) => fromPrice(i.product) === null).length;
  const noWarranty = items.filter((i) => !i.product.warranty).length;
  // Read from the build-time copy, not from GitHub: the dashboard should load
  // fast and this is one short file, already in the bundle.
  const activePayments = ALL_PAYMENT_METHODS.filter((m) => m.enabled).length;
  const activePaymentNames = methodListText('fr');
  const outOfStock = items.filter((i) => i.product.stock === 'out').length;

  const lastChangeLabel = lastChange
    ? new Date(lastChange).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';
  const lastChangeHint = lastChange
    ? new Date(lastChange).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    : 'Aucune modification lue';

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Tableau de bord"
        description="L'état du catalogue en un coup d'œil. Chaque enregistrement crée un commit sur GitHub et déclenche une nouvelle mise en ligne."
        action={
          <Button
            component={NextLink}
            href="/admin/produits/"
            variant="contained"
            startIcon={<Iconify icon="plus" size={18} />}
            fullWidth
          >
            Gérer les produits
          </Button>
        }
      />

      {notice ? (
        <Alert
          severity={notice.severity}
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={reload} startIcon={<Iconify icon="refresh" size={16} />}>
              Réessayer
            </Button>
          }
        >
          {notice.message}
        </Alert>
      ) : null}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          mb: 3,
        }}
      >
        <KpiCard
          label="Produits"
          value={String(total)}
          hint={source === 'github' ? 'Lus en direct depuis GitHub' : 'Dernière version publiée'}
          icon="tag"
          loading={loading}
          href="/admin/produits/"
        />
        <KpiCard
          label="Masqués"
          value={String(hidden)}
          hint={hidden ? 'Absents du site tant qu’ils sont masqués' : 'Tous les produits sont visibles'}
          icon="eye"
          tone="info"
          loading={loading}
          href="/admin/produits/?v=hidden"
        />
        <KpiCard
          label="Sans prix"
          value={String(noPrice)}
          hint={noPrice ? 'Affichent « Prix à confirmer »' : 'Tous les produits ont un prix'}
          icon="warning"
          tone="warning"
          loading={loading}
          href="/admin/produits/?v=noprice"
        />
        <KpiCard
          label="Sans garantie"
          value={String(noWarranty)}
          hint={
            noWarranty
              ? 'Leur fiche n’annonce aucune durée'
              : 'Chaque fiche annonce une durée'
          }
          icon="refresh"
          tone="warning"
          loading={loading}
          href="/admin/produits/?v=nowarranty"
        />
        <KpiCard
          label="Moyens de paiement"
          value={`${activePayments} sur ${ALL_PAYMENT_METHODS.length}`}
          hint={
            activePayments === 1
              ? `Seul ${activePaymentNames} est proposé`
              : `Proposés : ${activePaymentNames}`
          }
          icon="wallet"
          tone={activePayments === 1 ? 'warning' : 'info'}
          href="/admin/paiements/"
        />
        <KpiCard
          label="Dernière modification"
          value={lastChangeLabel}
          hint={lastChangeHint}
          icon="history"
          tone="success"
          href="/admin/historique/"
          span
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: '1fr',
          alignItems: 'start',
        }}
      >
        <Stack spacing={2}>
          <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
              Raccourcis
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Les trois choses que vous ferez le plus souvent.
            </Typography>
            <Stack spacing={1}>
              <Button
                component={NextLink}
                href="/admin/produits/?nouveau=1"
                color="inherit"
                startIcon={<Iconify icon="plus" size={18} />}
                endIcon={<Iconify icon="arrowRight" size={16} />}
                sx={{ justifyContent: 'flex-start', height: 48, px: 2, '& .MuiButton-endIcon': { ml: 'auto' } }}
              >
                Ajouter un produit
              </Button>
              <Button
                component={NextLink}
                href="/admin/stats/"
                color="inherit"
                startIcon={<Iconify icon="chart" size={18} />}
                endIcon={<Iconify icon="arrowRight" size={16} />}
                sx={{ justifyContent: 'flex-start', height: 48, px: 2, '& .MuiButton-endIcon': { ml: 'auto' } }}
              >
                Voir les statistiques
              </Button>
              <Button
                component={NextLink}
                href="/admin/historique/"
                color="inherit"
                startIcon={<Iconify icon="history" size={18} />}
                endIcon={<Iconify icon="arrowRight" size={16} />}
                sx={{ justifyContent: 'flex-start', height: 48, px: 2, '& .MuiButton-endIcon': { ml: 'auto' } }}
              >
                Qui a changé quoi
              </Button>
            </Stack>
          </Card>

          <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
              État du catalogue
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Ce que les visiteurs voient en ce moment.
            </Typography>
            <Stack divider={<Divider flexItem />} spacing={1.25}>
              {[
                { label: 'Visibles sur le site', value: total - hidden },
                { label: 'En rupture de stock', value: outOfStock },
                { label: 'Sans prix publié', value: noPrice },
              ].map((row) => (
                <Stack key={row.label} direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 0.5 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {row.label}
                  </Typography>
                  <Typography variant="subtitle2">{loading ? '…' : row.value}</Typography>
                </Stack>
              ))}
            </Stack>
          </Card>
        </Stack>
      </Box>
    </>
  );
}
