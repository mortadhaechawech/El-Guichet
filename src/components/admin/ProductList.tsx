'use client';

import { useMemo, useState } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import { Iconify } from '@/components/ui/Iconify';
import { ProductArt } from '@/components/ui/ProductArt';
import { categories, categoryArt, formatPrice, fromPrice, getCategory, localized, productArt } from '@/lib/catalog';
import type { StoredProduct } from '@/lib/github';

export type VisibilityFilter = 'all' | 'visible' | 'hidden' | 'noprice' | 'nowarranty';

const VISIBILITY_OPTIONS: { value: VisibilityFilter; label: string }[] = [
  { value: 'all', label: 'Tous les états' },
  { value: 'visible', label: 'Visibles' },
  { value: 'hidden', label: 'Masqués' },
  { value: 'noprice', label: 'Sans prix' },
  { value: 'nowarranty', label: 'Sans garantie' },
];

function StatusChips({ item }: { item: StoredProduct }) {
  const { product } = item;
  const price = fromPrice(product);
  return (
    <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
      {product.hidden ? <Chip size="small" color="default" label="Masqué" /> : null}
      {product.stock === 'out' ? <Chip size="small" color="error" label="Rupture" /> : null}
      {product.stock === 'on-request' ? <Chip size="small" color="warning" label="Sur demande" /> : null}
      {price === null ? <Chip size="small" color="warning" label="Sans prix" /> : null}
      {/* Shown here and nowhere else: a product with no guarantee simply says
          nothing about one on its page, so a customer never reads a placeholder. */}
      {!product.warranty ? (
        <Chip size="small" variant="outlined" color="warning" label="Garantie à remplir" />
      ) : null}
      {product.featured ? <Chip size="small" color="info" label="Mis en avant" /> : null}
    </Stack>
  );
}

function Row({
  item,
  onEdit,
  onDelete,
  onToggleHidden,
  busy,
  canWrite,
}: {
  item: StoredProduct;
  onEdit: () => void;
  onDelete: () => void;
  onToggleHidden: () => void;
  busy: boolean;
  canWrite: boolean;
}) {
  const { product } = item;
  const category = getCategory(product.category);
  const price = fromPrice(product);

  return (
    <Card sx={{ p: { xs: 1.5, sm: 2 }, opacity: product.hidden ? 0.72 : 1 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <ProductArt
          {...categoryArt(product.category)}
          image={product.image || productArt(product.slug)}
          alt=""
          size="sm"
          style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 12 }}
        />

        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Stack direction="row" spacing={1} alignItems="baseline" sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" noWrap sx={{ minWidth: 0 }}>
              {product.name.fr}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', flexShrink: 0 }}>
              #{product.order}
            </Typography>
          </Stack>

          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
            {category ? localized(category.name, 'fr') : product.category} ·{' '}
            {price !== null ? `à partir de ${formatPrice(price, 'fr')} DT` : 'prix à confirmer'} · {product.plans.length}{' '}
            {product.plans.length > 1 ? 'formules' : 'formule'}
          </Typography>

          <Box sx={{ mt: 0.75 }}>
            <StatusChips item={item} />
          </Box>
        </Box>

        {/*
          * Visibility, one click, without opening the product.
          *
          * The label says the state rather than the action, because the switch
          * already shows which way it goes, and "Masqué" next to a switch that
          * is off reads as a fact where "Masquer" would read as a question.
          * The width is fixed so the column does not jump by a few pixels
          * every time a word changes length.
          */}
        <Tooltip
          title={
            canWrite
              ? product.hidden
                ? 'Masqué : absent du site. Cliquez pour le publier.'
                : 'Visible sur le site. Cliquez pour le masquer.'
              : 'Connectez-vous pour changer la visibilité'
          }
        >
          <FormControlLabel
            sx={{ flexShrink: 0, mr: 0, ml: 0, display: { xs: 'none', md: 'flex' }, width: 124 }}
            control={
              <Switch
                size="small"
                checked={!product.hidden}
                disabled={!canWrite || busy}
                onChange={onToggleHidden}
                inputProps={{
                  'aria-label': product.hidden
                    ? `Publier ${product.name.fr}`
                    : `Masquer ${product.name.fr}`,
                }}
              />
            }
            label={
              <Typography variant="caption" sx={{ color: product.hidden ? 'text.disabled' : 'text.secondary' }}>
                {product.hidden ? 'Masqué' : 'Visible'}
              </Typography>
            }
          />
        </Tooltip>

        {/* Icon buttons on phones, labelled buttons from sm up. */}
        <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0, display: { xs: 'none', md: 'flex' } }}>
          <Button onClick={onEdit} color="inherit" variant="outlined" startIcon={<Iconify icon="pencil" size={16} />}>
            Modifier
          </Button>
          <Tooltip title={canWrite ? 'Supprimer' : 'Connectez-vous pour supprimer'}>
            <span>
              <IconButton onClick={onDelete} disabled={!canWrite} aria-label={`Supprimer ${product.name.fr}`} color="error">
                <Iconify icon="trash" size={18} />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
        <Stack direction="row" spacing={0.25} alignItems="center" sx={{ flexShrink: 0, display: { xs: 'flex', md: 'none' } }}>
          <Switch
            size="small"
            checked={!product.hidden}
            disabled={!canWrite || busy}
            onChange={onToggleHidden}
            inputProps={{
              'aria-label': product.hidden ? `Publier ${product.name.fr}` : `Masquer ${product.name.fr}`,
            }}
          />
          <IconButton onClick={onEdit} aria-label={`Modifier ${product.name.fr}`} color="inherit">
            <Iconify icon="pencil" size={18} />
          </IconButton>
          <IconButton onClick={onDelete} disabled={!canWrite} aria-label={`Supprimer ${product.name.fr}`} color="error">
            <Iconify icon="trash" size={18} />
          </IconButton>
        </Stack>
      </Stack>
    </Card>
  );
}

export function ProductList({
  items,
  loading,
  canWrite,
  visibility,
  onToggleHidden,
  togglingSlug,
  onVisibilityChange,
  onEdit,
  onDelete,
  onCreate,
}: {
  items: StoredProduct[];
  loading: boolean;
  canWrite: boolean;
  visibility: VisibilityFilter;
  /** Flips one product's visibility from the list, without opening it. */
  onToggleHidden: (item: StoredProduct) => void;
  /** Slug currently being saved, so its switch waits instead of flickering. */
  togglingSlug: string | null;
  onVisibilityChange: (v: VisibilityFilter) => void;
  onEdit: (item: StoredProduct) => void;
  onDelete: (item: StoredProduct) => void;
  onCreate: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ product }) => {
      if (category !== 'all' && product.category !== category) return false;
      if (visibility === 'visible' && product.hidden) return false;
      if (visibility === 'hidden' && !product.hidden) return false;
      if (visibility === 'noprice' && fromPrice(product) !== null) return false;
      if (visibility === 'nowarranty' && product.warranty) return false;
      if (!q) return true;
      return (
        Object.values(product.name).join(' ').toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        product.description.fr.toLowerCase().includes(q)
      );
    });
  }, [items, query, category, visibility]);

  return (
    <Stack spacing={2}>
      <Card sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <TextField
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un produit…"
            size="small"
            fullWidth
            type="search"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="search" size={18} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ flexGrow: 1 }}
            aria-label="Rechercher un produit"
          />
          <Stack direction="row" spacing={1.5}>
            <TextField
              select
              size="small"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              label="Catégorie"
              sx={{ minWidth: { xs: 0, sm: 190 }, flexGrow: { xs: 1, sm: 0 } }}
            >
              <MenuItem value="all">Toutes</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {localized(c.name, 'fr')}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              value={visibility}
              onChange={(e) => onVisibilityChange(e.target.value as VisibilityFilter)}
              label="État"
              sx={{ minWidth: { xs: 0, sm: 150 }, flexGrow: { xs: 1, sm: 0 } }}
            >
              {VISIBILITY_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Stack>
      </Card>

      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 0.5 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {loading ? 'Chargement…' : `${filtered.length} produit${filtered.length > 1 ? 's' : ''} sur ${items.length}`}
        </Typography>
        <Button
          variant="contained"
          onClick={onCreate}
          startIcon={<Iconify icon="plus" size={18} />}
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        >
          Ajouter un produit
        </Button>
      </Stack>

      {loading ? (
        <Stack spacing={1.5}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rounded" height={92} />
          ))}
        </Stack>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Box aria-hidden sx={{ color: 'text.disabled', mb: 1.5 }}>
            <Iconify icon="search" size={36} />
          </Box>
          <Typography variant="h6" component="p" sx={{ mb: 0.5 }}>
            Aucun produit ne correspond
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Changez la recherche ou les filtres.
          </Typography>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {filtered.map((item) => (
            <Row
              key={item.product.slug}
              item={item}
              canWrite={canWrite}
              onEdit={() => onEdit(item)}
              onDelete={() => onDelete(item)}
              onToggleHidden={() => onToggleHidden(item)}
              busy={togglingSlug === item.product.slug}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
