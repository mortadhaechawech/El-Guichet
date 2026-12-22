'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { PaymentMethodCard } from '@/components/admin/PaymentMethodCard';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { describeChange } from '@/components/admin/paymentsChange';
import { Iconify } from '@/components/ui/Iconify';
import { loadPayments, savePayments, GitHubError } from '@/lib/github';
import { ALL_PAYMENT_METHODS, type PaymentMethod } from '@/lib/payments';
import type { Locale } from '@/i18n';

/** The same phrase the storefront builds, so the effect of a switch is visible here. */
function previewSentence(methods: PaymentMethod[], locale: Locale): string {
  const names = methods.filter((m) => m.enabled).map((m) => m.short[locale]);
  if (!names.length) return '—';
  return new Intl.ListFormat(locale, { style: 'long', type: 'disjunction' }).format(names);
}

export function PaymentsView() {
  const { canWrite, status } = useAdminAuth();

  // The build-time copy is the fallback, so the page renders something useful
  // before GitHub answers and for a signed-out visitor.
  const [methods, setMethods] = useState<PaymentMethod[]>(ALL_PAYMENT_METHODS);
  const [original, setOriginal] = useState<PaymentMethod[]>(ALL_PAYMENT_METHODS);
  const [comment, setComment] = useState<string | undefined>(undefined);
  const [sha, setSha] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!canWrite) return;
    setLoading(true);
    setLoadError(null);
    try {
      const stored = await loadPayments();
      setMethods(stored.methods);
      setOriginal(stored.methods);
      setComment(stored.comment);
      setSha(stored.sha);
    } catch (err) {
      setLoadError(
        err instanceof GitHubError
          ? `Lecture impossible : ${err.message}`
          : 'Lecture impossible. Les valeurs affichées sont celles du dernier déploiement.',
      );
    } finally {
      setLoading(false);
    }
  }, [canWrite]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const activeCount = methods.filter((m) => m.enabled).length;
  const dirty = useMemo(() => JSON.stringify(methods) !== JSON.stringify(original), [methods, original]);
  /*
   * `details` is required of a method that is shown, not of one that is
   * hidden. A hidden method is one I have not set up yet — demanding its
   * account number here would make the whole page unsavable until I had
   * filled in every wallet I do not use. The switch on each card is what
   * refuses to SHOW a method whose details are empty, which is where the
   * promise to the customer actually lives.
   */
  const invalid = methods.some(
    (m) =>
      (['label', 'short', 'summary', 'afterPayment'] as const).some((f) =>
        (['fr', 'ar', 'en'] as const).some((l) => !m[f][l].trim()),
      ) || (m.enabled && (['fr', 'ar', 'en'] as const).some((l) => !m.details[l].trim())),
  );

  const update = (next: PaymentMethod) =>
    setMethods((prev) => prev.map((m) => (m.id === next.id ? next : m)));

  /** Moves a method and renumbers every `order`, so the values stay 1..n. */
  const move = (id: string, direction: -1 | 1) =>
    setMethods((prev) => {
      const index = prev.findIndex((m) => m.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((m, i) => ({ ...m, order: i + 1 }));
    });

  const save = async () => {
    if (!sha) {
      setSaveError("Le fichier n'a pas encore été lu depuis GitHub. Rechargez la page.");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const message = describeChange(original, methods);
      const newSha = await savePayments(methods, sha, message, comment);
      setSha(newSha);
      setOriginal(methods);
      setToast(`${message} — le site se met à jour dans une minute ou deux.`);
    } catch (err) {
      setSaveError(
        err instanceof GitHubError
          ? `Enregistrement refusé : ${err.message}`
          : "Enregistrement impossible. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (status !== 'signed-in' || !canWrite) {
    return (
      <>
        <AdminPageHeader
          eyebrow="Administration"
          title="Paiements"
          description="Choisissez les moyens de paiement proposés sur le site, leur ordre et leurs textes."
        />
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Paiements"
        description="Un moyen masqué disparaît partout : page des paiements, accueil, formulaire de commande, message WhatsApp, guides et référencement."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => void reload()}
              disabled={loading || saving}
              startIcon={<Iconify icon="refresh" size={18} />}
            >
              Recharger
            </Button>
            <Button
              variant="contained"
              onClick={() => void save()}
              disabled={!dirty || invalid || saving || loading}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="check" size={18} />}
            >
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </Stack>
        }
      />

      {loadError ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {loadError}
        </Alert>
      ) : null}
      {saveError ? (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setSaveError(null)}>
          {saveError}
        </Alert>
      ) : null}
      {activeCount === 1 ? (
        <Alert severity="info" icon={<Iconify icon="info" size={20} />} sx={{ mb: 3 }}>
          Une seule méthode est active, elle ne peut donc pas être masquée. Activez-en une autre d’abord.
        </Alert>
      ) : null}

      <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2, mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
          Ce que le site affichera
        </Typography>
        <Stack spacing={1}>
          {(
            [
              ['fr', 'Payer en dinars par'],
              ['ar', 'الخلاص بالدينار عبر'],
              ['en', 'Pay in dinars with'],
            ] as [Locale, string][]
          ).map(([loc, lead]) => (
            <Typography
              key={loc}
              variant="body2"
              sx={{ color: 'text.secondary' }}
              dir={loc === 'ar' ? 'rtl' : 'ltr'}
            >
              {lead}{' '}
              <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                {previewSentence(methods, loc)}
              </Box>
            </Typography>
          ))}
        </Stack>
      </Card>

      {loading ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      ) : (
        <Stack spacing={1.5}>
          {methods.map((method, index) => (
            <PaymentMethodCard
              key={method.id}
              method={method}
              expanded={expanded === method.id}
              onToggleExpand={() => setExpanded((prev) => (prev === method.id ? null : method.id))}
              onChange={update}
              onMove={(direction) => move(method.id, direction)}
              canMoveUp={index > 0}
              canMoveDown={index < methods.length - 1}
              disabled={saving}
              lastActive={method.enabled && activeCount === 1}
            />
          ))}
        </Stack>
      )}

      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 3 }}>
        Les coordonnées saisies ici sont publiques : elles s’affichent sur la page des moyens de paiement.
        Aucune méthode n’est jamais supprimée — masquez-la pour la retirer du site et la garder sous la main.
      </Typography>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={6000}
        onClose={() => setToast(null)}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
