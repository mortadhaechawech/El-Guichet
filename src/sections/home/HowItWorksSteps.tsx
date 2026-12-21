'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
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
      {showHeading ? (
        <SectionHeading title={t('home.steps.title')} subtitle={t('home.steps.subtitle')} />
      ) : (
        /* The step titles are <h3>; without the visible heading the outline
           would jump straight from the page <h1> to them. */
        <Typography variant="h2" component="h2" sx={visuallyHidden}>
          {t('home.steps.title')}
        </Typography>
      )}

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
                {/* The big "01" is ordinal decoration: the step's own title
                    carries the meaning, so it is drawn with CSS `content`
                    rather than as text a screen reader or a contrast check
                    would treat as content. */}
                <Box
                  aria-hidden
                  sx={{
                    '&::before': { content: `"${String(i + 1).padStart(2, '0')}"` },
                    typography: 'h2',
                    color: 'text.disabled',
                    opacity: 0.25,
                    lineHeight: 1,
                    fontSize: { xs: 40, md: 48 },
                  }}
                />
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
