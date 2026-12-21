'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { useLocale } from '@/components/providers/LocaleProvider';
import { FEATURES } from '@/config';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';
import { whatsappUrl } from '@/lib/order';

/**
 * Built, wired and empty on purpose.
 *
 * TODO: when real reviews exist, add them to `src/data/reviews.ts` and render
 * them here. Nothing is to be invented: no fake names, no fake star ratings.
 */
export function ReviewsSection() {
  const { t } = useLocale();
  if (!FEATURES.reviews) return null;

  return (
    <Section>
      <SectionHeading title={t('reviews.title')} subtitle={t('reviews.subtitle')} />
      <Reveal>
        <Stack
          spacing={2}
          alignItems="center"
          sx={{
            maxWidth: 560,
            mx: 'auto',
            px: 3,
            py: { xs: 5, md: 6 },
            textAlign: 'center',
            borderRadius: 3,
            border: (th) => `1px dashed ${th.palette.divider}`,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              color: 'text.disabled',
              bgcolor: 'action.hover',
            }}
          >
            <Iconify icon="star" size={28} />
          </Box>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {t('reviews.empty')}
          </Typography>
          <Button
            variant="outlined"
            color="inherit"
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<Iconify icon="whatsapp" size={18} />}
          >
            {t('reviews.emptyCta')}
          </Button>
        </Stack>
      </Reveal>
    </Section>
  );
}
