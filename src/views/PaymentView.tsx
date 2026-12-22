'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { enabledMethods } from '@/lib/payments';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Motion';
import { SectionHeading } from '@/components/ui/SectionHeading';

const ENABLED = enabledMethods();

/**
 * Every account number shown here comes from `src/config.ts` and nowhere else,
 * so the owner changes them in one place.
 */
export function PaymentView() {
  const { locale, t } = useLocale();

  return (
    <>
      <PageHero
        title={t('payment.title')}
        subtitle={t('payment.subtitle')}
        crumbs={[{ label: t('nav.payment') }]}
      />

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Alert severity="info" variant="outlined" icon={<Iconify icon="shield" size={20} />} sx={{ borderRadius: 2, mb: 4 }}>
          {t('payment.noOnlinePayment')}
        </Alert>

        <RevealGroup
          sx={{
            display: 'grid',
            gap: 2.5,
            // One method must not sit in a two-column grid with an empty
            // column beside it — a real possibility now that methods are
            // switched on and off from the admin.
            gridTemplateColumns: { xs: '1fr', md: ENABLED.length === 1 ? '1fr' : 'repeat(2, 1fr)' },
            maxWidth: ENABLED.length === 1 ? 560 : 'none',
            mx: ENABLED.length === 1 ? 'auto' : 0,
          }}
        >
          {ENABLED.map((m) => (
            <RevealItem key={m.id} variant="scaleIn" sx={{ height: '100%' }}>
              <Card sx={{ p: { xs: 2.5, md: 3.5 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Box
                    aria-hidden
                    sx={{
                      flexShrink: 0,
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      color: m.accent,
                      bgcolor: `color-mix(in srgb, ${m.accent} 14%, transparent)`,
                    }}
                  >
                    <Iconify icon={m.icon} size={24} />
                  </Box>
                  <Typography variant="h6" component="h2">
                    {m.label[locale]}
                  </Typography>
                </Stack>

                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, flexGrow: 1 }}>
                  {m.summary[locale]}
                </Typography>

                <Divider sx={{ mb: 2 }} />

                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  {t('payment.detailsTitle')}
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    mt: 0.5,
                    px: 1.5,
                    py: 1.25,
                    borderRadius: 1.5,
                    bgcolor: 'background.neutral',
                    fontFamily: 'monospace',
                    wordBreak: 'break-word',
                  }}
                >
                  {m.details[locale]}
                </Typography>

                <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mt: 2 }}>
                  {t('payment.afterTitle')}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {m.afterPayment[locale]}
                </Typography>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>

      <Box component="section" sx={{ bgcolor: 'background.neutral', py: { xs: 8, md: 12 } }}>
        <Container>
          <SectionHeading align="center" title={t('payment.afterPayment')} subtitle={t('payment.afterPaymentText')} maxWidth={700} />
          <Reveal sx={{ maxWidth: 700, mx: 'auto' }}>
            <Card sx={{ p: { xs: 2.5, md: 4 } }}>
              <Stack component="ol" spacing={2} sx={{ m: 0, pl: 3 }}>
                {['home.steps.step1.text', 'home.steps.step2.text', 'home.steps.step3.text'].map((k) => (
                  <Typography key={k} component="li" variant="body1" sx={{ color: 'text.secondary' }}>
                    {t(k)}
                  </Typography>
                ))}
              </Stack>
            </Card>
          </Reveal>
        </Container>
      </Box>
    </>
  );
}
