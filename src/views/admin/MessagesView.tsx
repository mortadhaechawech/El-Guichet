'use client';

import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Iconify } from '@/components/ui/Iconify';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { allProducts } from '@/lib/catalog';
import {
  customerWhatsappUrl,
  fillTemplate,
  normalizePhone,
  type MessageFields,
  type MessageTemplate,
} from '@/lib/messageTemplates';
import { loadTemplates, saveTemplates } from '@/lib/github';
import type { Locale } from '@/i18n';

const LOCALES: { id: Locale; label: string }[] = [
  { id: 'fr', label: 'Français' },
  { id: 'ar', label: 'العربية' },
  { id: 'en', label: 'English' },
];

/**
 * Sends nothing. It fills a template and opens WhatsApp with the text ready;
 * the send button is WhatsApp's own, pressed by me.
 *
 * The customer's number never leaves this page: it lives in React state, is
 * not written to the repository, not to localStorage, and not to the analytics
 * event. Reloading the page forgets it.
 */
export function MessagesView() {
  const { canWrite } = useAdminAuth();
  const products = useMemo(() => [...allProducts].sort((a, b) => a.name.fr.localeCompare(b.name.fr)), []);

  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [sha, setSha] = useState('');
  const [comment, setComment] = useState<string | undefined>();
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [locale, setLocale] = useState<Locale>('fr');
  const [templateId, setTemplateId] = useState('');
  const [phone, setPhone] = useState('');
  const [fields, setFields] = useState<MessageFields>({});
  const [editing, setEditing] = useState<MessageTemplate | null>(null);

  const load = async () => {
    setBusy(true);
    setError('');
    try {
      const stored = await loadTemplates();
      setTemplates(stored.templates);
      setComment(stored.comment);
      setSha(stored.sha);
      setTemplateId((prev) => prev || stored.templates[0]?.id || '');
      setLoaded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chargement impossible.');
    } finally {
      setBusy(false);
    }
  };

  const template = templates.find((t) => t.id === templateId);
  const message = template ? fillTemplate(template, locale, fields) : '';
  const tel = normalizePhone(phone);
  const ready = Boolean(template && message && tel.valid);

  const set = (key: keyof MessageFields) => (value: string) => setFields((f) => ({ ...f, [key]: value }));

  const persist = async (next: MessageTemplate[], label: string) => {
    setBusy(true);
    setError('');
    try {
      const nextSha = await saveTemplates(next, sha, `Modèles : ${label}`, comment);
      setSha(nextSha);
      setTemplates(next);
      setToast('Modèle enregistré. En ligne dans une minute ou deux.');
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Messages clients"
        description="Remplissez les champs, choisissez un modèle, WhatsApp s’ouvre avec le texte prêt. Rien n’est envoyé automatiquement : c’est vous qui appuyez sur Envoyer."
      />

      <Stack spacing={3}>
        <Box>
          <Button
            variant="outlined"
            onClick={load}
            disabled={busy}
            startIcon={<Iconify icon="refresh" size={18} />}
          >
            {loaded ? 'Recharger les modèles' : 'Charger les modèles'}
          </Button>
        </Box>
        <Alert severity="info" icon={<Iconify icon="shield" size={20} />}>
          Le numéro du client reste dans cette page : il n&apos;est enregistré ni sur GitHub, ni dans le navigateur,
          ni dans les statistiques. Recharger la page l&apos;oublie.
        </Alert>

        {error ? <Alert severity="error">{error}</Alert> : null}

        {!loaded ? (
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 5 }}>
              <Iconify icon="whatsapp" size={40} />
              <Typography sx={{ mt: 2, color: 'text.secondary' }}>
                Charge les modèles pour commencer.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>
                  La commande
                </Typography>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Numéro du client"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="22 205 781"
                      helperText={
                        phone && !tel.valid
                          ? 'Huit chiffres, ou le numéro international complet.'
                          : tel.valid
                            ? `Sera ouvert vers ${tel.hint}`
                            : 'Huit chiffres pour un numéro tunisien.'
                      }
                      error={Boolean(phone) && !tel.valid}
                      fullWidth
                      slotProps={{ htmlInput: { inputMode: 'tel' } }}
                    />
                    <TextField
                      label="Référence"
                      value={fields.reference ?? ''}
                      onChange={(e) => set('reference')(e.target.value)}
                      placeholder="EG-261222-4TY9"
                      fullWidth
                    />
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      select
                      label="Produit"
                      value={fields.produit ?? ''}
                      onChange={(e) => set('produit')(e.target.value)}
                      fullWidth
                    >
                      <MenuItem value="">—</MenuItem>
                      {products.map((p) => (
                        <MenuItem key={p.slug} value={p.name[locale] || p.name.fr}>
                          {p.name.fr}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      label="Formule"
                      value={fields.formule ?? ''}
                      onChange={(e) => set('formule')(e.target.value)}
                      placeholder="1 mois"
                      fullWidth
                    />
                    <TextField
                      label="Date de fin"
                      type="date"
                      value={fields.fin ?? ''}
                      onChange={(e) => set('fin')(e.target.value)}
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                      helperText="Facultatif : la ligne disparaît si vide."
                    />
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  sx={{ mb: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
                >
                  <Typography variant="subtitle2">Le message</Typography>
                  <Tabs value={locale} onChange={(_, v: Locale) => setLocale(v)} sx={{ minHeight: 0 }}>
                    {LOCALES.map((l) => (
                      <Tab key={l.id} value={l.id} label={l.label} sx={{ minHeight: 0, py: 1 }} />
                    ))}
                  </Tabs>
                </Stack>

                <Stack spacing={1.5}>
                  {templates.map((t) => (
                    <Card
                      key={t.id}
                      variant="outlined"
                      onClick={() => setTemplateId(t.id)}
                      sx={{
                        cursor: 'pointer',
                        borderColor: t.id === templateId ? 'primary.main' : undefined,
                        borderWidth: t.id === templateId ? 2 : 1,
                      }}
                    >
                      <CardContent
                        sx={{ py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, '&:last-child': { pb: 1.5 } }}
                      >
                        <Iconify icon={t.icon} size={20} />
                        <Typography sx={{ flex: 1, fontWeight: t.id === templateId ? 700 : 500 }}>
                          {t.label.fr}
                        </Typography>
                        {t.id === templateId ? <Chip size="small" label="choisi" color="primary" /> : null}
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing(t);
                          }}
                          disabled={!canWrite}
                          startIcon={<Iconify icon="pencil" size={16} />}
                        >
                          Modifier
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>
                  Aperçu — exactement ce que le client recevra
                </Typography>
                <Box
                  dir={locale === 'ar' ? 'rtl' : 'ltr'}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.neutral',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    fontSize: 15,
                    lineHeight: 1.7,
                    minHeight: 120,
                  }}
                >
                  {message || <Typography sx={{ color: 'text.disabled' }}>Choisis un modèle.</Typography>}
                </Box>
                <Divider sx={{ my: 2 }} />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
                  <Button
                    component="a"
                    href={ready ? customerWhatsappUrl(tel.digits, message) : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    size="large"
                    disabled={!ready}
                    startIcon={<Iconify icon="whatsapp" size={20} />}
                  >
                    Ouvrir WhatsApp
                  </Button>
                  <Button
                    variant="outlined"
                    disabled={!message}
                    onClick={() => {
                      void navigator.clipboard?.writeText(message);
                      setToast('Message copié.');
                    }}
                    startIcon={<Iconify icon="grid" size={18} />}
                  >
                    Copier le texte
                  </Button>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {ready
                      ? 'WhatsApp s’ouvre avec le message ; c’est vous qui appuyez sur Envoyer.'
                      : 'Il manque le numéro ou le modèle.'}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </>
        )}
      </Stack>

      <TemplateDialog
        template={editing}
        busy={busy}
        onClose={() => setEditing(null)}
        onSave={(next) =>
          persist(
            templates.map((t) => (t.id === next.id ? next : t)),
            next.label.fr,
          )
        }
      />

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}

function TemplateDialog({
  template,
  busy,
  onClose,
  onSave,
}: {
  template: MessageTemplate | null;
  busy: boolean;
  onClose: () => void;
  onSave: (t: MessageTemplate) => void;
}) {
  const [draft, setDraft] = useState<MessageTemplate | null>(null);
  const current = draft?.id === template?.id ? draft : template;

  if (!template || !current) return null;

  const setBody = (loc: Locale, value: string) =>
    setDraft({ ...current, body: { ...current.body, [loc]: value } });

  return (
    <Dialog open fullWidth maxWidth="md" onClose={onClose}>
      <DialogTitle>{current.label.fr}</DialogTitle>
      <DialogContent dividers>
        <Alert severity="info" sx={{ mb: 2 }}>
          Variables disponibles : <code>{'{produit}'}</code> <code>{'{formule}'}</code>{' '}
          <code>{'{reference}'}</code> <code>{'{fin}'}</code> <code>{'{politique}'}</code>. Une ligne dont la
          seule variable reste vide disparaît du message.
        </Alert>
        <Stack spacing={2}>
          {LOCALES.map((l) => (
            <TextField
              key={l.id}
              label={l.label}
              value={current.body[l.id]}
              onChange={(e) => setBody(l.id, e.target.value)}
              multiline
              minRows={6}
              fullWidth
              slotProps={{ htmlInput: { dir: l.id === 'ar' ? 'rtl' : 'ltr' } }}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" disabled={busy} onClick={() => onSave(current)}>
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
