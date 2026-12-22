'use client';

import { useCallback, useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { Iconify } from '@/components/ui/Iconify';
import { allProducts, localized } from '@/lib/catalog';
import { REVIEWS_CONTENT, type Review } from '@/lib/reviews';
import { loadReviews, saveReviews } from '@/lib/github';
import type { Locale } from '@/i18n';

const LANGS: { id: Locale; label: string }[] = [
  { id: 'fr', label: 'Français' },
  { id: 'ar', label: 'Arabe' },
  { id: 'en', label: 'Anglais' },
];

const today = () => new Date().toISOString().slice(0, 10);

function blank(): Review {
  return {
    id: `avis-${Date.now().toString(36)}`,
    author: '',
    productSlug: '',
    text: '',
    lang: 'fr',
    date: today(),
    screenshot: '',
    hidden: false,
  };
}

/**
 * Where real reviews are entered, and nothing else.
 *
 * The form asks for the customer's own words and nothing it could fill in
 * itself: there is no star rating, no suggested wording and no sample review,
 * because anything prefilled here would end up published as somebody's opinion.
 */
export function ReviewsAdminView() {
  const { status, canWrite } = useAdminAuth();
  const [reviews, setReviews] = useState<Review[]>(REVIEWS_CONTENT.reviews);
  const [externalUrl, setExternalUrl] = useState(REVIEWS_CONTENT.externalUrl);
  const [externalLabel, setExternalLabel] = useState(REVIEWS_CONTENT.externalLabel);
  const [comment, setComment] = useState<string | undefined>(undefined);
  const [sha, setSha] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [editing, setEditing] = useState<Review | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Review | null>(null);

  const read = useCallback(async () => {
    if (status !== 'signed-in' || !canWrite) return;
    setLoading(true);
    try {
      const stored = await loadReviews();
      setReviews(stored.reviews);
      setExternalUrl(stored.externalUrl);
      setExternalLabel(stored.externalLabel);
      setComment(stored.comment);
      setSha(stored.sha);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lecture impossible.');
    } finally {
      setLoading(false);
    }
  }, [status, canWrite]);

  useEffect(() => {
    void read();
  }, [read]);

  const persist = async (next: Review[], message: string, url = externalUrl, label = externalLabel) => {
    setSaving(true);
    setError(null);
    setDone(null);
    try {
      const nextSha = await saveReviews(
        { reviews: next, externalUrl: url, externalLabel: label, comment },
        sha,
        message,
      );
      setSha(nextSha);
      setReviews(next);
      setExternalUrl(url);
      setExternalLabel(label);
      setDone(`${message} — le site se met à jour dans une minute ou deux.`);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement refusé.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const toggle = (review: Review) =>
    persist(
      reviews.map((r) => (r.id === review.id ? { ...r, hidden: !r.hidden } : r)),
      `Avis : ${review.author} ${review.hidden ? 'affiché' : 'masqué'}`,
    );

  const submit = async () => {
    if (!editing) return;
    const next = isNew
      ? [...reviews, editing]
      : reviews.map((r) => (r.id === editing.id ? editing : r));
    const ok = await persist(next, `Avis : ${isNew ? 'ajouté' : 'modifié'} — ${editing.author}`);
    if (ok) setEditing(null);
  };

  const remove = async () => {
    if (!confirmDelete) return;
    const ok = await persist(
      reviews.filter((r) => r.id !== confirmDelete.id),
      `Avis : supprimé — ${confirmDelete.author}`,
    );
    if (ok) setConfirmDelete(null);
  };

  const visible = reviews.filter((r) => !r.hidden).length;
  const invalid = editing
    ? !editing.author.trim() || !editing.text.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(editing.date)
    : true;

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Avis clients"
        description="Les avis affichés sur la page d’accueil. La section disparaît entièrement du site tant qu’aucun avis n’est visible."
      />

      <Stack spacing={2.5}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {done ? <Alert severity="success">{done}</Alert> : null}

        <Alert severity="warning" icon={<Iconify icon="shield" size={20} />}>
          N’entrez ici que de vrais messages de vrais clients, avec leur accord sur le nom affiché. Le site ne publie
          aucune note en étoiles ni moyenne : une moyenne inventée est un faux avis de plus.
        </Alert>

        {loading && status === 'signed-in' ? (
          <Card sx={{ p: 3 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <CircularProgress size={18} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Lecture depuis GitHub…
              </Typography>
            </Stack>
          </Card>
        ) : (
          <>
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                color={visible ? 'success' : 'default'}
                label={`${visible} visible${visible > 1 ? 's' : ''} sur ${reviews.length}`}
                sx={{ fontWeight: 600 }}
              />
              {visible === 0 ? (
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  La section est absente du site.
                </Typography>
              ) : null}
              <Box sx={{ flexGrow: 1 }} />
              <Button
                variant="contained"
                disabled={!canWrite || saving}
                onClick={() => {
                  setEditing(blank());
                  setIsNew(true);
                }}
                startIcon={<Iconify icon="plus" size={18} />}
              >
                Ajouter un avis
              </Button>
            </Stack>

            {reviews.length === 0 ? (
              <Card sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Aucun avis pour l’instant. Quand un client vous écrit quelque chose de bien sur WhatsApp,
                  demandez-lui si vous pouvez le citer, et ajoutez-le ici.
                </Typography>
              </Card>
            ) : (
              <Stack spacing={1.5}>
                {reviews.map((review) => (
                  <Card key={review.id} sx={{ p: { xs: 2, sm: 2.5 } }}>
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Typography variant="subtitle2">{review.author}</Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            color={review.hidden ? 'default' : 'success'}
                            label={review.hidden ? 'Masqué' : 'Visible'}
                            sx={{ height: 20, fontSize: 11 }}
                          />
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                            {review.date} · {LANGS.find((l) => l.id === review.lang)?.label}
                          </Typography>
                        </Stack>
                        <Typography
                          variant="body2"
                          dir={review.lang === 'ar' ? 'rtl' : 'ltr'}
                          sx={{
                            color: 'text.secondary',
                            mt: 0.75,
                            textAlign: review.lang === 'ar' ? 'end' : 'start',
                          }}
                        >
                          {review.text}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Tooltip title={review.hidden ? 'Afficher' : 'Masquer'}>
                          <Switch
                            checked={!review.hidden}
                            onChange={() => void toggle(review)}
                            disabled={!canWrite || saving}
                            slotProps={{
                              input: {
                                'aria-label': `${review.hidden ? 'Afficher' : 'Masquer'} l’avis de ${review.author}`,
                              },
                            }}
                          />
                        </Tooltip>
                        <IconButton
                          onClick={() => {
                            setEditing(review);
                            setIsNew(false);
                          }}
                          disabled={!canWrite || saving}
                          aria-label={`Modifier l’avis de ${review.author}`}
                          size="small"
                        >
                          <Iconify icon="pencil" size={18} />
                        </IconButton>
                        <IconButton
                          onClick={() => setConfirmDelete(review)}
                          disabled={!canWrite || saving}
                          aria-label={`Supprimer l’avis de ${review.author}`}
                          size="small"
                          color="error"
                        >
                          <Iconify icon="trash" size={18} />
                        </IconButton>
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            )}

            <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant="overline" sx={{ color: 'text.disabled' }}>
                Lien Trustpilot ou Google
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.75, mb: 2 }}>
                Affiché sous les avis, seulement s’il est rempli — et seulement s’il y a au moins un avis visible.
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Adresse (https://…)"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  disabled={!canWrite || saving}
                  placeholder="https://www.trustpilot.com/review/…"
                  fullWidth
                />
                <TextField
                  label="Texte du bouton"
                  value={externalLabel}
                  onChange={(e) => setExternalLabel(e.target.value)}
                  disabled={!canWrite || saving}
                  placeholder="Voir nos avis sur Trustpilot"
                  fullWidth
                />
                <Stack direction="row" justifyContent="flex-end">
                  <Button
                    onClick={() => void persist(reviews, 'Avis : lien externe mis à jour', externalUrl, externalLabel)}
                    disabled={
                      !canWrite ||
                      saving ||
                      !sha ||
                      (externalUrl === REVIEWS_CONTENT.externalUrl && externalLabel === REVIEWS_CONTENT.externalLabel)
                    }
                    variant="contained"
                  >
                    Enregistrer le lien
                  </Button>
                </Stack>
              </Stack>
            </Card>
          </>
        )}
      </Stack>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        <DialogTitle>{isNew ? 'Ajouter un avis' : 'Modifier l’avis'}</DialogTitle>
        <DialogContent dividers>
          {editing ? (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="Nom ou initiales"
                value={editing.author}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                required
                fullWidth
                helperText="Ce que le client accepte de voir affiché : un prénom, ou des initiales."
              />
              <TextField
                select
                label="Produit concerné"
                value={editing.productSlug}
                onChange={(e) => setEditing({ ...editing, productSlug: e.target.value })}
                fullWidth
                helperText="Facultatif. Laissez vide si l’avis porte sur le service en général."
              >
                <MenuItem value="">— aucun —</MenuItem>
                {allProducts.map((p) => (
                  <MenuItem key={p.slug} value={p.slug}>
                    {localized(p.name, 'fr')}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Langue de l’avis"
                value={editing.lang}
                onChange={(e) => setEditing({ ...editing, lang: e.target.value as Locale })}
                fullWidth
                helperText="L’avis est affiché tel quel, dans sa langue, sur les trois versions du site."
              >
                {LANGS.map((l) => (
                  <MenuItem key={l.id} value={l.id}>
                    {l.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Texte de l’avis"
                value={editing.text}
                onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                required
                fullWidth
                multiline
                minRows={3}
                slotProps={{ htmlInput: { dir: editing.lang === 'ar' ? 'rtl' : 'ltr' } }}
                helperText="Les mots du client. Ne les réécrivez pas."
              />
              <TextField
                label="Date"
                type="date"
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Lien vers une capture"
                value={editing.screenshot}
                onChange={(e) => setEditing({ ...editing, screenshot: e.target.value })}
                fullWidth
                placeholder="https://…"
                helperText="Facultatif. La preuve du message d’origine, si vous l’avez publiée quelque part."
              />
              <Divider />
              <Stack direction="row" spacing={1} alignItems="center">
                <Switch
                  checked={!editing.hidden}
                  onChange={(e) => setEditing({ ...editing, hidden: !e.target.checked })}
                  slotProps={{ input: { 'aria-label': 'Afficher cet avis sur le site' } }}
                />
                <Typography variant="body2">{editing.hidden ? 'Masqué' : 'Visible sur le site'}</Typography>
              </Stack>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)} color="inherit">
            Annuler
          </Button>
          <Button onClick={() => void submit()} disabled={invalid || saving || !sha} variant="contained">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(confirmDelete)} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Supprimer cet avis ?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            L’avis de <strong>{confirmDelete?.author}</strong> sera retiré du fichier. Pour le cacher sans le perdre,
            utilisez plutôt l’interrupteur.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)} color="inherit">
            Annuler
          </Button>
          <Button onClick={() => void remove()} disabled={saving} color="error" variant="contained">
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
