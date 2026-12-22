'use client';

import { useCallback, useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { Iconify } from '@/components/ui/Iconify';
import { WHATSAPP } from '@/config';
import { CONTACT_CONTENT } from '@/lib/contact';
import { loadContact, saveContact } from '@/lib/github';
import type { Locale } from '@/i18n';

const FIELDS: { id: Locale; label: string; placeholder: string }[] = [
  { id: 'fr', label: 'Horaires (français)', placeholder: 'ex. Tous les jours, 9h – 20h' },
  { id: 'ar', label: 'Horaires (arabe)', placeholder: 'مثال: كل يوم، من 9 صباحًا إلى 8 مساءً' },
  { id: 'en', label: 'Horaires (anglais)', placeholder: 'e.g. Every day, 9am – 8pm' },
];

type Hours = Record<Locale, string>;

/**
 * The contact details the owner can change without touching the code.
 *
 * Only the opening hours, for now. They used to be hard-coded as
 * "Tous les jours, 9h – 22h" — hours nobody had confirmed, shown to customers
 * on every page. Leaving a field empty is a valid answer here: the site then
 * shows no hours at all rather than a guess.
 */
export function ContactSettingsView() {
  const { status, canWrite } = useAdminAuth();
  const [hours, setHours] = useState<Hours>(CONTACT_CONTENT.hours);
  const [sha, setSha] = useState('');
  const [comment, setComment] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const read = useCallback(async () => {
    if (status !== 'signed-in' || !canWrite) return;
    setLoading(true);
    try {
      const stored = await loadContact();
      setHours(stored.hours);
      setSha(stored.sha);
      setComment(stored.comment);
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

  const save = async () => {
    setSaving(true);
    setError(null);
    setDone(null);
    try {
      const filled = FIELDS.filter((f) => hours[f.id].trim()).map((f) => f.id);
      const message = filled.length
        ? `Contact : horaires mis à jour (${filled.join(', ')})`
        : 'Contact : horaires retirés';
      const next = await saveContact(hours, sha, message, comment);
      setSha(next);
      setDone(`${message} — le site se met à jour dans une minute ou deux.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement refusé.');
    } finally {
      setSaving(false);
    }
  };

  const changed = FIELDS.some((f) => hours[f.id] !== CONTACT_CONTENT.hours[f.id]);
  const shown = FIELDS.filter((f) => hours[f.id].trim());

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Contact"
        description="Le numéro WhatsApp et les horaires affichés sur le site."
      />

      <Stack spacing={2.5}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {done ? <Alert severity="success">{done}</Alert> : null}

        <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography variant="overline" sx={{ color: 'text.disabled' }}>
            Numéro WhatsApp
          </Typography>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1 }}>
            <Iconify icon="whatsapp" size={22} sx={{ color: '#25D366' }} />
            <Typography variant="h6" sx={{ fontFamily: 'monospace' }}>
              {WHATSAPP.display}
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1.5 }}>
            Il est affiché en toutes lettres dans le pied de page et sur la page Contact, et porte tous les liens de
            commande. Le changer touche à l’identité du service : il reste dans <code>src/config.ts</code>.
          </Typography>
        </Card>

        <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography variant="overline" sx={{ color: 'text.disabled' }}>
            Horaires de réponse
          </Typography>

          {loading && status === 'signed-in' ? (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 3 }}>
              <CircularProgress size={18} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Lecture depuis GitHub…
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={2} sx={{ mt: 2 }}>
              <Alert severity="info" sx={{ mb: 0.5 }}>
                Laissez vide tant que vous n’êtes pas sûr : aucun horaire ne s’affichera. Mieux vaut rien qu’un
                horaire que vous ne tiendrez pas.
              </Alert>

              {FIELDS.map((field) => (
                <TextField
                  key={field.id}
                  label={field.label}
                  placeholder={field.placeholder}
                  value={hours[field.id]}
                  onChange={(e) => setHours({ ...hours, [field.id]: e.target.value })}
                  disabled={!canWrite || saving}
                  fullWidth
                  slotProps={{ htmlInput: { dir: field.id === 'ar' ? 'rtl' : 'ltr' } }}
                />
              ))}

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'background.default',
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  Sur le site
                </Typography>
                {shown.length ? (
                  <Stack spacing={0.5} sx={{ mt: 0.75 }}>
                    {shown.map((f) => (
                      <Typography
                        key={f.id}
                        variant="body2"
                        dir={f.id === 'ar' ? 'rtl' : 'ltr'}
                        sx={{ textAlign: f.id === 'ar' ? 'end' : 'start' }}
                      >
                        {hours[f.id]}
                      </Typography>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.75 }}>
                    Aucun horaire affiché. La carte « Horaires » disparaît de la page Contact et la mention sous le
                    bouton flottant aussi.
                  </Typography>
                )}
              </Box>

              <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                <Button onClick={() => setHours(CONTACT_CONTENT.hours)} disabled={!changed || saving} color="inherit">
                  Annuler
                </Button>
                <Button
                  onClick={save}
                  disabled={!canWrite || !changed || saving || !sha}
                  variant="contained"
                  startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="check" size={18} />}
                >
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </Stack>
            </Stack>
          )}
        </Card>
      </Stack>
    </>
  );
}
