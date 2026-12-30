'use client';

import Box from '@mui/material/Box';
import { methodListText } from '@/lib/payments';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { useState } from 'react';
import { Section } from '@/components/ui/Section';
import { Iconify } from '@/components/ui/Iconify';
import { ProductCard } from '@/components/ui/ProductCard';
import { DiscountBadge, ProductBadge, StockBadge } from '@/components/ui/Badges';
import { ProductArt } from '@/components/ui/ProductArt';
import { products } from '@/lib/catalog';
import { pxToRem } from '@/theme/typography';

const RAMPS = ['primary', 'secondary', 'info', 'success', 'warning', 'error'] as const;
const SHADES = ['lighter', 'light', 'main', 'dark', 'darker'] as const;
const GREYS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

function Swatch({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <Stack spacing={0.75}>
      <Box sx={{ height: 64, borderRadius: 1.5, bgcolor: color, border: (t) => `1px solid ${t.palette.divider}` }} />
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
        {value}
      </Typography>
    </Stack>
  );
}

function Block({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <Stack spacing={2.5} sx={{ mb: 8 }}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h2">
          {title}
        </Typography>
        {note ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {note}
          </Typography>
        ) : null}
      </Stack>
      <Divider />
      {children}
    </Stack>
  );
}

const TYPE_SCALE = [
  ['h1', 'Display 1 — Barlow 800'],
  ['h2', 'Display 2 — Barlow 800'],
  ['h3', 'Display 3 — Barlow 700'],
  ['h4', 'Heading 4 — DM Sans 700'],
  ['h5', 'Heading 5 — DM Sans 700'],
  ['h6', 'Heading 6 — DM Sans 600'],
  ['subtitle1', 'Subtitle 1 — 600'],
  ['subtitle2', 'Subtitle 2 — 600'],
  ['body1', 'Body 1 — paragraphe courant, 16px'],
  ['body2', 'Body 2 — texte secondaire, 14px'],
  ['caption', 'Caption — 12px'],
  ['overline', 'Overline — 12px majuscules'],
] as const;

/**
 * The living style guide at `/design`.
 *
 * It renders the real components from the real theme, so it stays correct by
 * construction: if a token changes, this page changes with it.
 */
export function DesignView() {
  const [tab, setTab] = useState(0);
  const sample = products[0];
  const promoSample = { ...products[6], plans: products[6].plans.map((p, i) => (i === 0 ? { ...p, priceTND: 39, oldPriceTND: 59 } : p)), badge: 'bestseller' as const };

  return (
    <Section component="div">
      <Stack spacing={1} sx={{ mb: 8 }}>
        <Typography variant="overline" sx={{ color: 'var(--eg-accent)' }}>
          elGuichet
        </Typography>
        <Typography variant="h1" component="h1">
          Design system
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 680 }}>
          Les jetons et composants réels du site, rendus avec le thème réel. Basculez le mode clair/sombre et la langue
          depuis l’en-tête : tout ce qui suit suit.
        </Typography>
      </Stack>

      <Block title="Couleurs" note="Six rampes sémantiques en cinq nuances, plus l’échelle de gris qui porte toutes les surfaces translucides.">
        <Stack spacing={3}>
          {RAMPS.map((ramp) => (
            <Box key={ramp}>
              <Typography variant="subtitle2" sx={{ mb: 1, textTransform: 'capitalize' }}>
                {ramp}
              </Typography>
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' } }}>
                {SHADES.map((shade) => (
                  <Swatch
                    key={shade}
                    color={`var(--mui-palette-${ramp}-${shade})`}
                    label={shade}
                    value={`${ramp}.${shade}`}
                  />
                ))}
              </Box>
            </Box>
          ))}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Grey
            </Typography>
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(9, 1fr)' } }}>
              {GREYS.map((g) => (
                <Swatch key={g} color={`var(--mui-palette-grey-${g})`} label={String(g)} value={`grey.${g}`} />
              ))}
            </Box>
          </Box>
        </Stack>
      </Block>

      <Block title="Typographie" note="Barlow pour les titres d’affichage, DM Sans pour le reste. En arabe, les deux basculent sur Noto Sans Arabic.">
        <Stack spacing={2} divider={<Divider flexItem />}>
          {TYPE_SCALE.map(([variant, label]) => (
            <Stack
              key={variant}
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ sm: 'baseline' }}
              justifyContent="space-between"
            >
              {/* `component="p"` so the specimen does not add headings to the page outline. */}
              <Typography variant={variant} component="p" sx={{ flex: 1, minWidth: 0 }}>
                {label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: 'monospace', flexShrink: 0 }}>
                {variant}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Block>

      <Block title="Boutons" note="Rayon 8, graisse 700, jamais de majuscules forcées. Hauteurs : 30 / 36 / 48.">
        <Stack spacing={3}>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
            <Button variant="contained" color="inherit" size="large">
              Contained inherit
            </Button>
            <Button variant="contained" color="primary" size="large">
              Contained primary
            </Button>
            <Button variant="outlined" color="inherit" size="large">
              Outlined
            </Button>
            <Button variant="text" color="inherit" size="large">
              Text
            </Button>
          </Stack>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
            <Button variant="contained" color="inherit">
              Medium
            </Button>
            <Button variant="contained" color="inherit" size="small">
              Small
            </Button>
            <Button variant="contained" color="inherit" startIcon={<Iconify icon="whatsapp" size={18} />}>
              Avec icône
            </Button>
            <Button variant="contained" color="inherit" endIcon={<Iconify icon="arrowRight" size={16} />}>
              Suivant
            </Button>
            <Button variant="contained" color="inherit" disabled>
              Désactivé
            </Button>
          </Stack>
        </Stack>
      </Block>

      <Block title="Badges et puces" note="Variante douce : fond à 16 % de la couleur, étiquette dans la nuance foncée.">
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
          {(['in', 'out', 'on-request'] as const).map((stock) => (
            <StockBadge
              key={stock}
              stock={stock}
              labels={{ in: 'En stock', out: 'Rupture', onRequest: 'Sur demande' }}
            />
          ))}
          <DiscountBadge percent={34} />
          <ProductBadge badge="bestseller" label="Populaire" />
          <ProductBadge badge="new" label="Nouveau" />
          <ProductBadge badge="promo" label="Promo" />
          <Chip size="small" label="Neutre" />
          <Chip size="small" color="info" label="Info" />
        </Stack>
      </Block>

      <Block title="Champs, onglets, accordéon">
        <Stack spacing={4}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ maxWidth: 640 }}>
            <TextField label="Prénom" placeholder="Votre prénom" fullWidth />
            <TextField label="E-mail du compte" placeholder="vous@exemple.com" helperText="Jamais de mot de passe." fullWidth />
          </Stack>
          <Box>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons={false}>
              <Tab label="Tout" />
              <Tab label="Outils IA" />
              <Tab label="Cartes cadeaux" />
            </Tabs>
          </Box>
          <Box sx={{ maxWidth: 720 }}>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<Iconify icon="chevronDown" size={20} />}>
                <Typography variant="subtitle1">Dois-je donner mon mot de passe ?</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2">
                  Non, jamais. Ce site ne contient aucun champ de mot de passe.
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<Iconify icon="chevronDown" size={20} />}>
                <Typography variant="subtitle1">Comment se passe le paiement ?</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2">{methodListText('fr')}, en dinars.</Typography>
              </AccordionDetails>
            </Accordion>
          </Box>
        </Stack>
      </Block>

      <Block title="Carte produit" note="Illustration générée à partir de l’accentColor du produit : ni photo ni logo de marque.">
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' } }}>
          <ProductCard locale="fr" product={sample} />
          <ProductCard locale="fr" product={promoSample} />
          <ProductCard locale="fr" product={{ ...products[16], stock: 'out' as const }} />
          <ProductCard locale="fr" product={products[4]} />
        </Box>
      </Block>

      <Block title="Ombres" note="Jeu teinté par le canal gris-500 en clair, noir en sombre.">
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' } }}>
          {(['z1', 'z8', 'z16', 'z24', 'card', 'dropdown', 'primary', 'error'] as const).map((k) => (
            <Stack
              key={k}
              spacing={0.5}
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: (t) => t.customShadows[k],
              }}
            >
              <Typography variant="subtitle2">{k}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                customShadows.{k}
              </Typography>
            </Stack>
          ))}
        </Box>
      </Block>

      <Block title="Icônes et illustrations" note="Jeu d’icônes en ligne, 24 × 24, dessiné en currentColor. Aucune requête réseau.">
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))' }}>
          {['sparkles', 'palette', 'play', 'music', 'book', 'code', 'cloud', 'gamepad', 'gift', 'briefcase', 'phone', 'wallet', 'bank', 'cash', 'whatsapp', 'check', 'clock', 'shield', 'lock', 'tag', 'globe', 'bolt'].map((i) => (
            <Stack key={i} spacing={0.75} alignItems="center" sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.neutral' }}>
              <Iconify icon={i} size={24} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
                {i}
              </Typography>
            </Stack>
          ))}
        </Box>
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, mt: 3 }}>
          <ProductArt icon="sparkles" accentColor="#8E33FF" style={{ aspectRatio: '16 / 9' }} />
          <ProductArt icon="gamepad" accentColor="#FFAB00" style={{ aspectRatio: '16 / 9' }} />
          <ProductArt icon="music" accentColor="#1DB954" style={{ aspectRatio: '16 / 9' }} />
        </Box>
      </Block>

      <Block title="Espacement et rayons" note={`Unité ${pxToRem(8)} (8px). Cartes 16px, champs et boutons 8px, pilules 999px.`}>
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          {[1, 1.5, 2, 3].map((r) => (
            <Stack key={r} spacing={0.75} alignItems="center">
              <Box sx={{ width: 88, height: 64, borderRadius: r, bgcolor: 'primary.lighter', border: (t) => `1px solid ${t.palette.divider}` }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {r * 8}px
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Block>
    </Section>
  );
}
