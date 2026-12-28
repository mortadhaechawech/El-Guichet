'use client';

import { useEffect, useMemo, useState } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Tooltip from '@mui/material/Tooltip';
import { Iconify } from '@/components/ui/Iconify';
import {
  ORDER_STATUSES,
  countByStatus,
  merge,
  nextStatus,
  readOrders,
  remove,
  serialize,
  setStatus,
  upsert,
  writeOrders,
  type OrderStatus,
  type TrackedOrder,
} from '@/lib/orders';

const LABEL: Record<OrderStatus, string> = {
  'awaiting-payment': 'En attente de paiement',
  paid: 'Payé (vérifié)',
  delivered: 'Livré',
};

/** What the button that moves an order on says, per current status. */
const ADVANCE: Record<OrderStatus, string> = {
  'awaiting-payment': 'Marquer payé',
  paid: 'Marquer livré',
  delivered: '',
};

const COLOR: Record<OrderStatus, 'warning' | 'info' | 'success'> = {
  'awaiting-payment': 'warning',
  paid: 'info',
  delivered: 'success',
};

const REF_SHAPE = /^EG-\d{6}-[A-Z0-9]{4}$/;

/** "il y a 3 h" — enough to see which orders have been sitting. */
function since(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!Number.isFinite(mins) || mins < 1) return "à l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  return `il y a ${days} j`;
}

/**
 * Where an order stands: waiting for payment, paid and checked, delivered.
 *
 * It is a notebook, not a database. Nothing on this site records an order —
 * the customer taps WhatsApp and the conversation is the only trace — so the
 * three states are kept here, in this browser, and the rows hold no customer
 * details at all: a reference, what was bought, how much, and the step.
 *
 * That has a plain consequence, and the card says so rather than hiding it:
 * this list lives on this device. The copy button is how it travels.
 */
export function OrderTracker() {
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [ref, setRef] = useState('');
  const [product, setProduct] = useState('');
  const [amount, setAmount] = useState('');

  // localStorage is not there during the server render, so the first paint is
  // the empty shell and the rows arrive straight after.
  useEffect(() => {
    setOrders(readOrders());
    setLoaded(true);
  }, []);

  const save = (next: TrackedOrder[]) => {
    setOrders(next);
    if (!writeOrders(next)) {
      setError("Ce navigateur refuse d'enregistrer. La liste tiendra jusqu'à la fermeture de l'onglet.");
    }
  };

  const counts = useMemo(() => countByStatus(orders), [orders]);
  const shown = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter],
  );

  const refClean = ref.trim().toUpperCase();
  const refKnown = orders.some((o) => o.ref === refClean);
  const refValid = REF_SHAPE.test(refClean);

  const add = () => {
    if (!refValid) return;
    const now = new Date().toISOString();
    const existing = orders.find((o) => o.ref === refClean);
    save(
      upsert(orders, {
        ref: refClean,
        product: product.trim(),
        amountTND: Math.max(0, Math.round(Number(amount) || 0)),
        // Re-adding a reference keeps where it had got to.
        status: existing?.status ?? 'awaiting-payment',
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }),
    );
    setRef('');
    setProduct('');
    setAmount('');
    setToast(existing ? 'Commande mise à jour.' : 'Commande ajoutée.');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(serialize(orders));
      setToast(`${orders.length} commande${orders.length > 1 ? 's' : ''} copiée${orders.length > 1 ? 's' : ''}.`);
    } catch {
      setError("Le navigateur a refusé l'accès au presse-papiers.");
    }
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const next = merge(orders, text);
      save(next);
      setToast(`Liste fusionnée : ${next.length} commande${next.length > 1 ? 's' : ''}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Texte illisible.');
    }
  };

  return (
    <Card sx={{ p: { xs: 2.5, md: 3 }, mb: 3 }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h6">Commandes</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Où en est chaque commande : en attente de paiement, payée (vérifiée), livrée. La référence
            est celle que le client vous a envoyée sur WhatsApp.
          </Typography>
        </Box>

        <Alert severity="info" variant="outlined" icon={<Iconify icon="info" size={20} />}>
          Cette liste est enregistrée <strong>dans ce navigateur</strong>, pas dans le dépôt : une commande
          est une donnée personnelle et le dépôt est public. Elle ne suit donc pas d&apos;un appareil à
          l&apos;autre, et vider les données du navigateur l&apos;efface. Le bouton <strong>Copier</strong> sert
          à la transporter. Aucun nom, numéro ni e-mail n&apos;est stocké ici.
        </Alert>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'flex-start' }}>
          <TextField
            label="Référence"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="EG-261228-GPZY"
            error={Boolean(refClean) && !refValid}
            helperText={
              refClean && !refValid
                ? 'Format attendu : EG-AAMMJJ-XXXX'
                : refKnown
                  ? 'Référence déjà suivie : elle sera mise à jour.'
                  : ' '
            }
            sx={{ flex: 1, minWidth: 0 }}
            slotProps={{ htmlInput: { maxLength: 14, style: { fontFamily: 'monospace' } } }}
          />
          <TextField
            label="Produit"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="ChatGPT Plus, 1 mois"
            helperText=" "
            sx={{ flex: 1.3, minWidth: 0 }}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            label="Montant"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="79"
            helperText=" "
            sx={{ width: { xs: '100%', sm: 120 } }}
            slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }}
          />
          <Button
            variant="contained"
            onClick={add}
            disabled={!refValid}
            startIcon={<Iconify icon="plus" size={18} />}
            sx={{ height: 56, flexShrink: 0 }}
          >
            Ajouter
          </Button>
        </Stack>

        <Divider />

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Chip
            label={`Toutes (${orders.length})`}
            onClick={() => setFilter('all')}
            color={filter === 'all' ? 'primary' : 'default'}
            variant={filter === 'all' ? 'filled' : 'outlined'}
          />
          {ORDER_STATUSES.map((s) => (
            <Chip
              key={s}
              label={`${LABEL[s]} (${counts[s]})`}
              onClick={() => setFilter(s)}
              color={filter === s ? COLOR[s] : 'default'}
              variant={filter === s ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>

        {loaded && !orders.length ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', py: 2, textAlign: 'center' }}>
            Aucune commande suivie. Ajoutez la référence d&apos;une commande reçue sur WhatsApp.
          </Typography>
        ) : null}

        {loaded && orders.length && !shown.length ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', py: 2, textAlign: 'center' }}>
            Aucune commande à cette étape.
          </Typography>
        ) : null}

        <Stack spacing={1.25}>
          {shown.map((o) => {
            const next = nextStatus(o.status);
            return (
              <Stack
                key={o.ref}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                sx={{
                  p: 1.75,
                  borderRadius: 2,
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontFamily: 'monospace' }}>
                    {o.ref}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
                    {o.product || '—'}
                    {o.amountTND > 0 ? ` · ${o.amountTND} DT` : ''}
                    {` · ${since(o.updatedAt)}`}
                  </Typography>
                </Box>

                <Chip size="small" label={LABEL[o.status]} color={COLOR[o.status]} sx={{ flexShrink: 0 }} />

                <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
                  {next ? (
                    <Button size="small" variant="outlined" onClick={() => save(setStatus(orders, o.ref, next))}>
                      {ADVANCE[o.status]}
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => save(setStatus(orders, o.ref, 'paid'))}
                    >
                      Revenir à payé
                    </Button>
                  )}
                  <Tooltip title="Retirer de la liste">
                    <IconButton size="small" onClick={() => save(remove(orders, o.ref))}>
                      <Iconify icon="trash" size={18} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            );
          })}
        </Stack>

        {orders.length ? (
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {/* No copy glyph in the icon set, and inventing one for a single
                button is not worth the weight. The label carries it. */}
            <Button size="small" variant="outlined" onClick={copy}>
              Copier la liste
            </Button>
            <Button size="small" variant="text" onClick={paste}>
              Coller et fusionner
            </Button>
          </Stack>
        ) : (
          <Button size="small" variant="text" onClick={paste} sx={{ alignSelf: 'flex-start' }}>
            Coller une liste
          </Button>
        )}
      </Stack>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={() => setError('')}>
        <Alert severity="error" onClose={() => setError('')} variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </Card>
  );
}
