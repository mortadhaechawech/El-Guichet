'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Divider from '@mui/material/Divider';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import { Iconify } from '@/components/ui/Iconify';
import { ICON_NAMES } from '@/components/ui/Iconify';
import { ProductCard } from '@/components/ui/ProductCard';
import { categories, localized, type Badge, type Localized } from '@/lib/catalog';
import { uploadImage } from '@/lib/github';
import {
  emptyPlan,
  hints,
  slugify,
  toProduct,
  validate,
  type Errors,
  type ProductDraft,
} from './productForm';

const LOCALE_TABS = [
  { key: 'fr' as const, label: 'Français' },
  { key: 'ar' as const, label: 'العربية' },
  { key: 'en' as const, label: 'English' },
];

const BADGES: { value: Badge; label: string }[] = [
  { value: null, label: 'Aucun' },
  { value: 'bestseller', label: 'Meilleure vente' },
  { value: 'new', label: 'Nouveau' },
  { value: 'promo', label: 'Promo' },
];

const ACTIVATIONS: { value: ProductDraft['activationMethod']; label: string }[] = [
  { value: 'own-account', label: 'Sur le compte du client' },
  { value: 'gift-card-code', label: 'Code de carte cadeau' },
  { value: 'credentials', label: 'Identifiants envoyés' },
  { value: 'download-panel', label: 'Panneau de téléchargement' },
];

/** A field group that holds the same text in the three languages. */
function LocalizedField({
  label,
  value,
  onChange,
  locale,
  multiline,
  rows,
  error,
  helperText,
  required,
}: {
  label: string;
  value: Localized;
  onChange: (next: Localized) => void;
  locale: 'fr' | 'ar' | 'en';
  multiline?: boolean;
  rows?: number;
  error?: string;
  helperText?: string;
  required?: boolean;
}) {
  return (
    <TextField
      label={`${label} — ${LOCALE_TABS.find((t) => t.key === locale)?.label}`}
      value={value[locale]}
      onChange={(e) => onChange({ ...value, [locale]: e.target.value })}
      fullWidth
      multiline={multiline}
      minRows={rows}
      required={required}
      error={Boolean(error)}
      helperText={error || helperText}
      // Arabic text must be entered and shown right to left, or it is unreadable.
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      slotProps={{ htmlInput: { lang: locale } }}
    />
  );
}

export function ProductEditor({
  draft,
  setDraft,
  errors,
  onSave,
  onCancel,
  onDelete,
  saving,
  canWrite,
  isNew,
  saveError,
  takenSlugs,
}: {
  draft: ProductDraft;
  setDraft: (next: ProductDraft) => void;
  errors: Errors;
  onSave: () => void;
  onCancel: () => void;
  onDelete?: () => void;
  saving: boolean;
  canWrite: boolean;
  isNew: boolean;
  saveError: string | null;
  takenSlugs: string[];
}) {
  const [locale, setLocale] = useState<'fr' | 'ar' | 'en'>('fr');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  /**
   * A freshly uploaded file is committed to public/uploads, but that path does
   * not exist on the live site until Vercel has redeployed. So the preview uses
   * a local object URL until then; the draft still stores the real path.
   */
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Object URLs are a document-lifetime leak unless they are revoked.
  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  // A logo is offered only when one has actually been vendored for this slug.
  const preview = useMemo(() => {
    const p = toProduct(draft);
    return localPreview ? { ...p, image: localPreview } : p;
  }, [draft, localPreview]);
  const advice = useMemo(() => hints(draft), [draft]);
  const blocking = useMemo(() => validate(draft, takenSlugs), [draft, takenSlugs]);
  const hasErrors = Object.keys(blocking).length > 0;

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => setDraft({ ...draft, [key]: value });

  // The slug follows the name until it is edited by hand, then it stops moving:
  // changing a slug renames the file and breaks the product's public URL.
  // The French name drives the slug; the Arabic and English ones never do.
  const setName = (loc: keyof Localized, value: string) => {
    const name = { ...draft.name, [loc]: value };
    setDraft({
      ...draft,
      name,
      ...(loc === 'fr' && !slugTouched ? { slug: slugify(value) } : {}),
    });
  };

  const setPlan = (index: number, patch: Partial<ProductDraft['plans'][number]>) => {
    const plans = draft.plans.map((p, i) => (i === index ? { ...p, ...patch } : p));
    setDraft({ ...draft, plans });
  };

  const movePlan = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= draft.plans.length) return;
    const plans = [...draft.plans];
    [plans[index], plans[target]] = [plans[target], plans[index]];
    setDraft({ ...draft, plans });
  };

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const path = await uploadImage(file, draft.slug || slugify(draft.name.fr));
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(URL.createObjectURL(file));
      set('image', path);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "L'image n'a pas pu être envoyée.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const saveButton = (
    <Button
      variant="contained"
      size="large"
      onClick={onSave}
      disabled={!canWrite || saving || hasErrors}
      startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="check" size={18} />}
      fullWidth
    >
      {saving ? 'Enregistrement…' : isNew ? 'Créer le produit' : 'Enregistrer'}
    </Button>
  );

  const cancelButton = (
    <Button onClick={onCancel} color="inherit" variant="outlined" size="large" disabled={saving} fullWidth>
      Annuler
    </Button>
  );

  const deleteButton = onDelete ? (
    <Button
      onClick={onDelete}
      color="error"
      disabled={!canWrite || saving}
      startIcon={<Iconify icon="trash" size={16} />}
      fullWidth
    >
      Supprimer ce produit
    </Button>
  ) : null;

  const statusNote = hasErrors ? (
    <Typography variant="caption" sx={{ color: 'error.main', textAlign: 'center', pt: 0.5 }}>
      Corrigez les champs en rouge avant d&apos;enregistrer.
    </Typography>
  ) : (
    <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center', pt: 0.5 }}>
      L&apos;enregistrement crée un commit sur GitHub, puis le site se remet en ligne tout seul (1 à 2 minutes).
    </Typography>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 3,
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
        // Room for the fixed action bar on phones.
        pb: { xs: 12, lg: 0 },
      }}
    >
      {/* ------------------------------------------------------------ form */}
      <Stack spacing={2.5} sx={{ minWidth: 0 }}>
        {saveError ? <Alert severity="error">{saveError}</Alert> : null}
        {!canWrite ? (
          <Alert severity="info" icon={<Iconify icon="lock" size={20} />}>
            Vous pouvez tout consulter et modifier à l&apos;écran, mais l&apos;enregistrement demande une connexion avec
            un jeton GitHub autorisé à écrire.
          </Alert>
        ) : null}

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
            Identité
          </Typography>
          <Stack spacing={2}>
            {([
              { id: 'fr', label: 'Nom du produit (français)', help: 'Le nom affiché sur le site français, en texte simple.' },
              { id: 'ar', label: 'Nom du produit (arabe)', help: 'Vide : le site arabe reprend le nom français.' },
              { id: 'en', label: 'Nom du produit (anglais)', help: 'Vide : le site anglais reprend le nom français.' },
            ] as const).map((loc) => (
              <TextField
                key={loc.id}
                label={loc.label}
                value={draft.name[loc.id]}
                onChange={(e) => setName(loc.id, e.target.value)}
                fullWidth
                required={loc.id === 'fr'}
                error={Boolean(errors[`name.${loc.id}`])}
                helperText={errors[`name.${loc.id}`] || loc.help}
                slotProps={{ htmlInput: { dir: loc.id === 'ar' ? 'rtl' : 'ltr' } }}
              />
            ))}
            <TextField
              label="Identifiant (URL et nom de fichier)"
              value={draft.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set('slug', e.target.value.toLowerCase());
              }}
              fullWidth
              required
              error={Boolean(errors.slug)}
              helperText={
                errors.slug ||
                (isNew
                  ? 'Généré à partir du nom. Il sert d’adresse : /boutique/mon-produit/.'
                  : 'Changer l’identifiant renomme le fichier et change l’adresse publique du produit.')
              }
              slotProps={{ input: { startAdornment: <InputAdornment position="start">/boutique/</InputAdornment> } }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                label="Catégorie"
                value={draft.category}
                onChange={(e) => set('category', e.target.value)}
                fullWidth
                error={Boolean(errors.category)}
                helperText={errors.category}
              >
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {localized(c.name, 'fr')}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Région du code"
                value={draft.region ?? ''}
                onChange={(e) => set('region', e.target.value.trim() || null)}
                fullWidth
                helperText="Écrit sur la carte, en haut à droite. Par exemple : USA · USD. Vide, rien ne s’affiche."
              />
              <TextField
                select
                label="Badge"
                value={draft.badge ?? ''}
                onChange={(e) => set('badge', (e.target.value || null) as Badge)}
                fullWidth
                helperText="Pastille affichée sur la carte."
              >
                {BADGES.map((b) => (
                  <MenuItem key={b.label} value={b.value ?? ''}>
                    {b.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
            Visuel
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Sans image, une illustration est générée à partir de l&apos;icône et de la couleur.
          </Typography>

          {uploadError ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          ) : null}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'flex-start' }}>
            <Box
              sx={{
                width: { xs: '100%', sm: 150 },
                height: 110,
                flexShrink: 0,
                borderRadius: 2,
                border: (th) => `1px dashed ${th.palette.divider}`,
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
                color: draft.accentColor,
                bgcolor: `color-mix(in srgb, ${draft.accentColor} 10%, transparent)`,
              }}
            >
              {localPreview || draft.image ? (
                <Box
                  component="img"
                  src={localPreview || draft.image}
                  alt=""
                  sx={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain' }}
                />
              ) : (
                <Iconify icon={draft.icon} size={38} />
              )}
            </Box>

            <Stack spacing={1.5} sx={{ flexGrow: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                <Button
                  onClick={() => fileInput.current?.click()}
                  variant="outlined"
                  color="inherit"
                  disabled={!canWrite || uploading}
                  startIcon={
                    uploading ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="upload" size={16} />
                  }
                >
                  {uploading ? 'Envoi…' : draft.image ? 'Remplacer' : 'Téléverser une image'}
                </Button>
                {draft.image ? (
                  <Button
                    onClick={() => {
                      if (localPreview) URL.revokeObjectURL(localPreview);
                      setLocalPreview(null);
                      set('image', '');
                    }}
                    color="inherit"
                    startIcon={<Iconify icon="close" size={16} />}
                  >
                    Retirer
                  </Button>
                ) : null}
              </Stack>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) => void pickImage(e.target.files?.[0])}
              />

              <Alert severity="info" icon={<Iconify icon="info" size={18} />} sx={{ py: 0.5 }}>
                {draft.image
                  ? "L'image téléversée est affichée sur la fiche, à la place de l'illustration."
                  : "Sans image, la fiche montre l'illustration de sa catégorie avec le nom du produit écrit dessus. Aucun logo de marque n'est affiché sur le site."}
              </Alert>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  label="Icône"
                  value={draft.icon}
                  onChange={(e) => set('icon', e.target.value)}
                  fullWidth
                  size="small"
                >
                  {ICON_NAMES.map((name) => (
                    <MenuItem key={name} value={name}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Iconify icon={name} size={18} />
                        <span>{name}</span>
                      </Stack>
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Couleur d'accent"
                  value={draft.accentColor}
                  onChange={(e) => set('accentColor', e.target.value)}
                  size="small"
                  fullWidth
                  error={Boolean(errors.accentColor)}
                  helperText={errors.accentColor}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Box
                            component="input"
                            type="color"
                            aria-label="Choisir la couleur d'accent"
                            value={/^#[0-9a-fA-F]{6}$/.test(draft.accentColor) ? draft.accentColor : '#FA541C'}
                            onChange={(e) => set('accentColor', (e.target as HTMLInputElement).value.toUpperCase())}
                            sx={{
                              width: 28,
                              height: 28,
                              p: 0,
                              border: 'none',
                              borderRadius: 1,
                              bgcolor: 'transparent',
                              cursor: 'pointer',
                            }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Stack>
              <Alert severity="warning" icon={<Iconify icon="info" size={18} />} sx={{ py: 0.25 }}>
                N&apos;utilisez que des images dont vous avez le droit. Les logos de marque appartiennent à leurs
                propriétaires.
              </Alert>
            </Stack>
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
            Textes
          </Typography>
          <Tabs value={locale} onChange={(_, v) => setLocale(v as 'fr' | 'ar' | 'en')} sx={{ mb: 2.5 }}>
            {LOCALE_TABS.map((t) => (
              <Tab key={t.key} value={t.key} label={t.label} />
            ))}
          </Tabs>
          <Stack spacing={2}>
            <LocalizedField
              label="Description"
              value={draft.description}
              onChange={(v) => set('description', v)}
              locale={locale}
              multiline
              rows={4}
              required={locale === 'fr'}
              error={locale === 'fr' ? errors['description.fr'] : undefined}
              helperText="Ce que c'est, et comment le client le reçoit. Pas de mot de passe, jamais."
            />
            <LocalizedField
              label="Délai de livraison"
              value={draft.deliveryTime}
              onChange={(v) => set('deliveryTime', v)}
              locale={locale}
              required={locale === 'fr'}
              error={locale === 'fr' ? errors['deliveryTime.fr'] : undefined}
              helperText="Par exemple : 1 à 6 heures."
            />
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="h6" component="h2">
              Formules et prix
            </Typography>
            <Button
              onClick={() => setDraft({ ...draft, plans: [...draft.plans, emptyPlan()] })}
              startIcon={<Iconify icon="plus" size={16} />}
              size="small"
            >
              Ajouter
            </Button>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Un prix à 0 signifie « pas encore publié ». Tant qu’aucune formule n’a de prix, le produit est retiré de la boutique et sa fiche passe en noindex ; il revient tout seul dès qu’un prix est saisi.
          </Typography>

          {errors.plans ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errors.plans}
            </Alert>
          ) : null}

          <Stack spacing={2}>
            {draft.plans.map((plan, i) => (
              <Box
                key={plan.key}
                sx={{ p: 2, borderRadius: 2, border: (th) => `1px solid ${th.palette.divider}`, bgcolor: 'background.neutral' }}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    Formule {i + 1}
                  </Typography>
                  <Stack direction="row" spacing={0.25}>
                    <IconButton size="small" onClick={() => movePlan(i, -1)} disabled={i === 0} aria-label="Monter">
                      <Iconify icon="chevronDown" size={16} sx={{ transform: 'rotate(180deg)' }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => movePlan(i, 1)}
                      disabled={i === draft.plans.length - 1}
                      aria-label="Descendre"
                    >
                      <Iconify icon="chevronDown" size={16} />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDraft({ ...draft, plans: draft.plans.filter((_, j) => j !== i) })}
                      disabled={draft.plans.length === 1}
                      aria-label="Supprimer cette formule"
                    >
                      <Iconify icon="trash" size={16} />
                    </IconButton>
                  </Stack>
                </Stack>

                <Stack spacing={1.5}>
                  <LocalizedField
                    label="Intitulé"
                    value={plan.label}
                    onChange={(v) => setPlan(i, { label: v })}
                    locale={locale}
                    required={locale === 'fr'}
                    error={locale === 'fr' ? errors[`plans.${i}.label`] : undefined}
                    helperText="Par exemple : 12 mois."
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      label="Durée (mois)"
                      value={plan.durationMonths}
                      onChange={(e) => setPlan(i, { durationMonths: e.target.value })}
                      type="number"
                      size="small"
                      fullWidth
                      error={Boolean(errors[`plans.${i}.durationMonths`])}
                      helperText={errors[`plans.${i}.durationMonths`] || '0 pour un achat unique.'}
                    />
                    <TextField
                      label="Prix"
                      value={plan.priceTND}
                      onChange={(e) => setPlan(i, { priceTND: e.target.value })}
                      type="number"
                      size="small"
                      fullWidth
                      error={Boolean(errors[`plans.${i}.priceTND`])}
                      helperText={errors[`plans.${i}.priceTND`]}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">DT</InputAdornment> } }}
                    />
                    <TextField
                      label="Ancien prix"
                      value={plan.oldPriceTND}
                      onChange={(e) => setPlan(i, { oldPriceTND: e.target.value })}
                      type="number"
                      size="small"
                      fullWidth
                      error={Boolean(errors[`plans.${i}.oldPriceTND`])}
                      helperText={errors[`plans.${i}.oldPriceTND`] || 'Barré sur la fiche. Laissez vide si inutile.'}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">DT</InputAdornment> } }}
                    />
                    {/*
                      * The supplier cost. Visible here and nowhere else: it is
                      * not copied into the public catalogue, so no visitor and
                      * no search engine ever sees what we pay.
                      */}
                    <TextField
                      label="Coût d’achat"
                      value={plan.purchaseCost}
                      onChange={(e) => setPlan(i, { purchaseCost: e.target.value })}
                      type="number"
                      size="small"
                      fullWidth
                      error={Boolean(errors[`plans.${i}.purchaseCost`])}
                      helperText={
                        errors[`plans.${i}.purchaseCost`] ||
                        'Privé : ce que la formule nous coûte. Jamais publié.'
                      }
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">DT</InputAdornment> } }}
                    />
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
            Affichage et disponibilité
          </Typography>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                label="Méthode d'activation"
                value={draft.activationMethod}
                onChange={(e) => set('activationMethod', e.target.value as ProductDraft['activationMethod'])}
                fullWidth
              >
                {ACTIVATIONS.map((a) => (
                  <MenuItem key={a.value} value={a.value}>
                    {a.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Ordre d'affichage"
                value={draft.order}
                onChange={(e) => set('order', e.target.value)}
                type="number"
                fullWidth
                error={Boolean(errors.order)}
                helperText={errors.order || 'Le plus petit passe en premier.'}
              />
            </Stack>
            <Divider />
            <Stack spacing={0.5}>
              <TextField
                select
                label="Disponibilité"
                value={draft.stock}
                onChange={(e) => set('stock', e.target.value as ProductDraft['stock'])}
                helperText={
                  draft.stock === 'out'
                    ? 'Badge rouge, et le bouton de commande devient « Me prévenir ».'
                    : draft.stock === 'on-request'
                      ? 'Badge orange. La commande reste possible, le délai se convient sur WhatsApp.'
                      : 'Badge vert, commande immédiate.'
                }
                sx={{ maxWidth: 360 }}
              >
                <MenuItem value="in">Disponible</MenuItem>
                <MenuItem value="out">Rupture de stock</MenuItem>
                <MenuItem value="on-request">Sur demande</MenuItem>
              </TextField>
              {/*
                * The guarantee is a promise the shop keeps at its own cost, so
                * the field starts empty and an empty field publishes nothing.
                * It is two inputs rather than free text so the duration can be
                * written correctly in the three languages, and read by search
                * engines, without anyone translating anything.
                */}
              <Stack direction="row" spacing={1.5} sx={{ maxWidth: 360 }}>
                <TextField
                  label="Garantie"
                  value={draft.warrantyValue}
                  onChange={(e) => set('warrantyValue', e.target.value)}
                  error={Boolean(errors.warrantyValue)}
                  helperText={
                    errors.warrantyValue ||
                    (draft.warrantyValue.trim()
                      ? 'Affiché sur la fiche. Vous vous engagez à remettre le service en état pendant cette durée.'
                      : 'Vide : aucune garantie annoncée sur cette fiche.')
                  }
                  inputMode="numeric"
                  sx={{ flex: 1 }}
                />
                <TextField
                  select
                  label="Unité"
                  value={draft.warrantyUnit}
                  onChange={(e) => set('warrantyUnit', e.target.value as ProductDraft['warrantyUnit'])}
                  disabled={!draft.warrantyValue.trim()}
                  sx={{ width: 130 }}
                >
                  <MenuItem value="day">Jours</MenuItem>
                  <MenuItem value="month">Mois</MenuItem>
                </TextField>
              </Stack>
              <FormControlLabel
                control={<Switch checked={draft.featured} onChange={(e) => set('featured', e.target.checked)} />}
                label="Mis en avant sur la page d'accueil"
              />
              <FormControlLabel
                control={<Switch checked={draft.hidden} onChange={(e) => set('hidden', e.target.checked)} />}
                label="Masqué (absent du site, conservé ici)"
              />
            </Stack>
          </Stack>
        </Card>
      </Stack>

      {/* --------------------------------------------------------- preview */}
      {/* On a phone this column comes first: the card and the warnings are the
          context you want before editing, and the save buttons move to a fixed
          bar so they are reachable without scrolling back up. */}
      <Box sx={{ minWidth: 0, order: { xs: -1, lg: 0 } }}>
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 96 } }}>
          <Stack spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                Aperçu dans la boutique
              </Typography>
              {/* The storefront's own card, so what is shown here is what ships.
                  Clicks are off: it links to a page that may not exist yet. */}
              <Box sx={{ pointerEvents: 'none', maxWidth: 320, mx: { xs: 'auto', lg: 0 } }}>
                <ProductCard locale={locale} product={preview} />
              </Box>
            </Box>

            {advice.length ? (
              <Alert severity="info" icon={<Iconify icon="info" size={20} />}>
                <AlertTitle sx={{ fontSize: 14 }}>À vérifier</AlertTitle>
                <Stack component="ul" sx={{ pl: 2, m: 0, gap: 0.5 }}>
                  {advice.map((a) => (
                    <Typography component="li" variant="caption" key={a}>
                      {a}
                    </Typography>
                  ))}
                </Stack>
              </Alert>
            ) : null}

            <Card sx={{ p: 2, display: { xs: 'none', lg: 'block' } }}>
              <Stack spacing={1}>
                {saveButton}
                {cancelButton}
                {deleteButton}
                {statusNote}
              </Stack>
            </Card>
          </Stack>
        </Box>
      </Box>

      {/* Phones: delete stays at the end of the form, away from Save. */}
      {onDelete ? (
        <Box sx={{ display: { lg: 'none' } }}>
          <Card sx={{ p: 2 }}>
            <Stack spacing={1}>
              {deleteButton}
              {statusNote}
            </Stack>
          </Card>
        </Box>
      ) : null}

      {/* Phones: the save bar follows you down the form. */}
      <Box
        sx={{
          display: { xs: 'block', lg: 'none' },
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: (th) => th.zIndex.appBar,
          px: 2,
          pt: 1.5,
          pb: 'calc(12px + env(safe-area-inset-bottom))',
          bgcolor: 'rgba(var(--mui-palette-background-paperChannel) / 0.97)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderTop: (th) => `1px solid ${th.palette.divider}`,
        }}
      >
        <Stack direction="row" spacing={1}>
          <Box sx={{ width: 120, flexShrink: 0 }}>{cancelButton}</Box>
          <Box sx={{ flexGrow: 1 }}>{saveButton}</Box>
        </Stack>
      </Box>
    </Box>
  );
}
