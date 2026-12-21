'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';

const STEPS = [
  { key: 'step1', icon: 'tag' },
  { key: 'step2', icon: 'wallet' },
  { key: 'step3', icon: 'check' },
] as const;

/**
 * Choisir → Payer en dinars → Recevoir.
 *
 * `showHeading` is turned off on /comment-ca-marche, where the page's own H1
 * already says the same thing.
 */
export function HowItWorksSteps({ showHeading = true }: { showHeading?: boolean } = {}) {
  const { t } = useLocale();

  return (
    <Section neutral>
      {showHeading ? <SectionHeading title={t('home.steps.title')} subtitle={t('home.steps.subtitle')} /> : null}

      <RevealGroup
        sx={{
          display: 'grid',
          gap: { xs: 3, md: 4 },
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          position: 'relative',
        }}
      >
        {STEPS.map((step, i) => (
          <RevealItem key={step.key}>
            <Stack
              spacing={2}
              sx={{
                position: 'relative',
                height: '100%',
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                bgcolor: 'background.paper',
                boxShadow: (th) => th.customShadows.card,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    color: 'primary.main',
                    bgcolor: 'primary.lighter',
                  }}
                >
                  <Iconify icon={step.icon} size={28} />
                </Box>
                <Typography
                  variant="h2"
                  component="span"
                  aria-hidden
                  sx={{ color: 'text.disabled', opacity: 0.25, lineHeight: 1, fontSize: { xs: 40, md: 48 } }}
                >
                  {String(i + 1).padStart(2, '0')}
                </Typography>
              </Stack>
              <Typography variant="h5" component="h3">
                {t(`home.steps.${step.key}.title`)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t(`home.steps.${step.key}.text`)}
              </Typography>
            </Stack>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
