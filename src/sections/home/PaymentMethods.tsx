'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { PAYMENT_METHODS } from '@/config';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';

export function PaymentMethodsSection() {
  const { locale, t } = useLocale();
  const methods = PAYMENT_METHODS.filter((m) => m.enabled);

  return (
    <Section neutral>
      <SectionHeading
        title={t('home.payment.title')}
        subtitle={t('home.payment.subtitle')}
      />
      <RevealGroup
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        }}
      >
        {methods.map((m) => (
          <RevealItem key={m.id} variant="scaleIn">
            <Stack
              spacing={1.5}
              sx={{
                height: '100%',
                p: 3,
                borderRadius: 3,
                bgcolor: 'background.paper',
                boxShadow: (th) => th.customShadows.card,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  display: 'grid',
                  placeItems: 'center',
                  color: m.accent,
                  bgcolor: `color-mix(in srgb, ${m.accent} 14%, transparent)`,
                }}
              >
                <Iconify icon={m.icon} size={26} />
              </Box>
              <Typography variant="h6" component="h3">
                {m.label[locale]}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {m.summary[locale]}
              </Typography>
            </Stack>
          </RevealItem>
        ))}
      </RevealGroup>

      <Stack alignItems="center" sx={{ mt: 5 }}>
        <Button
          variant="contained"
          color="inherit"
          size="large"
          component={NextLink}
          href={route(locale, 'payment')}
          endIcon={<Iconify icon="arrowRight" size={18} />}
        >
          {t('nav.payment')}
        </Button>
      </Stack>
    </Section>
  );
}
