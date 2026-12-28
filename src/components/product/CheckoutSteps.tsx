'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from '@/components/ui/Iconify';

const WHATSAPP_GREEN = '#25D366';

/**
 * What happens after the order message is sent, written out in four steps.
 *
 * The shop takes no payment on the site, so between "I want this" and "here is
 * your access" there is a stretch the customer goes through on their own: pay
 * from their bank app, send the receipt, wait for it to be checked. Left
 * unsaid, that stretch reads as silence. Numbered, it reads as a process.
 *
 * The proof button is the only part that does anything: it opens WhatsApp with
 * the reference and the amount already written, so the customer only has to
 * attach the screenshot. The screenshot itself never touches this site — there
 * is no upload field and no server to receive one.
 */
export function CheckoutSteps({
  proofHref,
  reference,
  amount,
  onProofClick,
}: {
  proofHref: string;
  reference: string;
  /** Already formatted with its currency, or empty when the price is still to be agreed. */
  amount: string;
  onProofClick?: () => void;
}) {
  const { t } = useLocale();

  const steps = [
    { title: t('checkout.step1Title'), text: t('checkout.step1'), icon: 'wallet' },
    { title: t('checkout.step2Title'), text: t('checkout.step2'), icon: 'whatsapp' },
    { title: t('checkout.step3Title'), text: t('checkout.step3'), icon: 'shield' },
    { title: t('checkout.step4Title'), text: t('checkout.step4'), icon: 'check' },
  ];

  return (
    <Box
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: 2,
        border: (th) => `1.5px solid ${th.palette.divider}`,
        bgcolor: 'background.neutral',
      }}
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Iconify icon="check" size={18} />
          <Typography variant="subtitle1">{t('checkout.stepsTitle')}</Typography>
        </Stack>

        <Stack component="ol" spacing={1.75} sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {steps.map((s, i) => (
            <Stack key={s.title} component="li" direction="row" spacing={1.5} alignItems="flex-start">
              {/* The number carries the order, so the icon beside it is decoration
                  and is left out of the accessibility tree. */}
              <Box
                aria-hidden
                sx={{
                  flexShrink: 0,
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'common.white',
                  bgcolor: 'var(--eg-accent)',
                }}
              >
                {i + 1}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2">{s.title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {s.text}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          justifyContent="space-between"
          alignItems="baseline"
          sx={{ pt: 1.5, borderTop: (th) => `1px dashed ${th.palette.divider}` }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('product.orderRef')}
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
            {reference}
          </Typography>
        </Stack>

        {amount ? (
          <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="baseline">
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {t('checkout.amount')}
            </Typography>
            <Typography variant="subtitle2">{amount}</Typography>
          </Stack>
        ) : null}

        <Button
          fullWidth
          size="large"
          variant="contained"
          href={proofHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onProofClick}
          startIcon={<Iconify icon="whatsapp" size={20} />}
          sx={{
            bgcolor: WHATSAPP_GREEN,
            color: '#0B2B16',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#1FBE5B', boxShadow: 'none' },
          }}
        >
          {t('checkout.proofButton')}
        </Button>

        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('checkout.proofHint')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('checkout.noUpload')}
        </Typography>
      </Stack>
    </Box>
  );
}
