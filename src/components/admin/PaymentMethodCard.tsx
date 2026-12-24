'use client';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Switch from '@mui/material/Switch';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import { Iconify } from '@/components/ui/Iconify';
import type { Locale } from '@/i18n';
import { missingDetails, type PaymentMethod } from '@/lib/payments';

const LOCALES: { id: Locale; label: string }[] = [
  { id: 'fr', label: 'Français' },
  { id: 'ar', label: 'العربية' },
  { id: 'en', label: 'English' },
];

const FIELDS = [
  {
    key: 'label' as const,
    label: 'Titre de la carte',
    help: 'Le titre affiché sur la page des moyens de paiement.',
  },
  {
    key: 'short' as const,
    label: 'Nom court',
    help: 'Utilisé dans les phrases : « payer en dinars par D17, Flouci ou Wafacash ». Garde-le court.',
  },
  {
    key: 'summary' as const,
    label: 'Résumé',
    help: 'Une phrase qui explique comment ça marche.',
  },
  {
    key: 'details' as const,
    label: 'Coordonnées',
    help: 'Affiché tel quel au client : numéro, RIB, nom du bénéficiaire. Ne mettez rien ici que vous ne voulez pas rendre public. Tant que ce champ est vide, le moyen ne peut pas être affiché.',
  },
  {
    key: 'afterPayment' as const,
    label: 'Après le paiement',
    help: 'Ce que le client fait une fois qu’il a payé : envoyer la capture du reçu avec sa référence, par exemple.',
  },
];

const LOCALE_NAMES: Record<string, string> = { fr: 'français', ar: 'arabe', en: 'anglais' };

export function PaymentMethodCard({
  method,
  expanded,
  onToggleExpand,
  onChange,
  onMove,
  canMoveUp,
  canMoveDown,
  disabled,
  lastActive,
}: {
  method: PaymentMethod;
  expanded: boolean;
  onToggleExpand: () => void;
  onChange: (next: PaymentMethod) => void;
  onMove: (direction: -1 | 1) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  disabled: boolean;
  /** True when this is the only method still switched on. */
  lastActive: boolean;
}) {
  const todo = FIELDS.some((f) => LOCALES.some((l) => method[f.key][l.id].startsWith('TODO')));

  const setText = (key: (typeof FIELDS)[number]['key'], locale: Locale, value: string) =>
    onChange({ ...method, [key]: { ...method[key], [locale]: value } });

  /*
   * A method with no account details cannot be shown: the card on the site
   * would carry an empty box under "Coordonnées", and a customer would have
   * nothing to pay into. The switch stays off and says what is missing,
   * rather than letting the mistake reach the site and be found there.
   */
  const missing = method.enabled ? [] : missingDetails(method);
  const blockedReason = missing.length
    ? `Coordonnées vides (${missing.map((l) => LOCALE_NAMES[l]).join(', ')}). Renseignez-les avant d'afficher ce moyen.`
    : '';

  return (
    <Card
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2,
        borderColor: method.enabled ? 'divider' : 'transparent',
        bgcolor: method.enabled ? 'background.paper' : 'action.hover',
        transition: 'border-color .2s, background-color .2s',
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          aria-hidden
          sx={{
            width: 42,
            height: 42,
            flexShrink: 0,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor: method.enabled ? `${method.accent}1A` : 'action.selected',
            color: method.enabled ? method.accent : 'text.disabled',
          }}
        >
          <Iconify icon={method.icon} size={22} />
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="subtitle1"
            sx={{
              color: method.enabled ? 'text.primary' : 'text.secondary',
              // Wrapping beats an ellipsis here: "Virement / versement
              // bancaire" truncates to "Virement / v…" on a phone, which is
              // exactly the method you cannot then tell apart from another.
              lineHeight: 1.3,
            }}
          >
            {method.label.fr}
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }} useFlexGap flexWrap="wrap">
            <Chip
              size="small"
              label={method.enabled ? 'Visible' : 'Masqué'}
              color={method.enabled ? 'success' : 'default'}
              variant={method.enabled ? 'filled' : 'outlined'}
            />
            {todo ? <Chip size="small" label="À compléter" color="warning" variant="outlined" /> : null}
          </Stack>
        </Box>

        <Stack direction="row" spacing={0.25} alignItems="center" sx={{ flexShrink: 0 }}>
          <Tooltip title="Monter">
            <span>
              <IconButton size="small" onClick={() => onMove(-1)} disabled={disabled || !canMoveUp} aria-label={`Monter ${method.label.fr}`}>
                <Iconify icon="chevronUp" size={18} />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Descendre">
            <span>
              <IconButton size="small" onClick={() => onMove(1)} disabled={disabled || !canMoveDown} aria-label={`Descendre ${method.label.fr}`}>
                <Iconify icon="chevronDown" size={18} />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip
            title={
              lastActive
                ? 'Impossible de masquer la dernière méthode active : le site doit toujours proposer une façon de payer.'
                : method.enabled
                  ? 'Masquer partout sur le site'
                  : blockedReason || 'Afficher sur le site'
            }
          >
            <span>
              <Switch
                checked={method.enabled}
                disabled={disabled || lastActive || Boolean(blockedReason)}
                onChange={(e) => onChange({ ...method, enabled: e.target.checked })}
                // slotProps, not inputProps: in MUI v7 the deprecated
                // inputProps never reaches the input, leaving the switch with
                // no accessible name at all.
                slotProps={{ input: { 'aria-label': `${method.enabled ? 'Masquer' : 'Afficher'} ${method.label.fr}` } }}
              />
            </span>
          </Tooltip>
          <IconButton
            size="small"
            onClick={onToggleExpand}
            aria-label={`${expanded ? 'Replier' : 'Modifier les textes de'} ${method.label.fr}`}
            aria-expanded={expanded}
          >
            <Iconify icon={expanded ? 'chevronUp' : 'pencil'} size={18} />
          </IconButton>
        </Stack>
      </Stack>

      <Collapse in={expanded} unmountOnExit>
        <Divider sx={{ my: 2.5 }} />
        <Stack spacing={3}>
          {blockedReason ? <Alert severity="warning">{blockedReason}</Alert> : null}
          {FIELDS.map((field) => (
            <Box key={field.key}>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                {field.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                {field.help}
              </Typography>
              <Stack spacing={1.5}>
                {LOCALES.map((loc) => (
                  <TextField
                    key={loc.id}
                    label={loc.label}
                    value={method[field.key][loc.id]}
                    onChange={(e) => setText(field.key, loc.id, e.target.value)}
                    disabled={disabled}
                    fullWidth
                    size="small"
                    multiline={field.key === 'summary' || field.key === 'details'}
                    minRows={field.key === 'details' ? 2 : 1}
                    error={!method[field.key][loc.id].trim()}
                    helperText={!method[field.key][loc.id].trim() ? 'Ne peut pas rester vide.' : undefined}
                    slotProps={{ htmlInput: { dir: loc.id === 'ar' ? 'rtl' : 'ltr' } }}
                  />
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      </Collapse>
    </Card>
  );
}
