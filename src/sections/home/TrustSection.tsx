'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';

const ITEMS = [
  { key: 'item1', icon: 'shield' },
  { key: 'item2', icon: 'lock' },
  { key: 'item3', icon: 'tag' },
  { key: 'item4', icon: 'check' },
] as const;

/**
 * Deliberately a list of commitments, not a wall of statistics: the site has no
 * customer count, no "years of experience" and no star rating, because none of
 * those can be verified yet.
 */
export function TrustSection() {
  const { t } = useLocale();

  return (
    <Section>
      <SectionHeading title={t('home.trust.title')} subtitle={t('home.trust.subtitle')} />
      <RevealGroup
        sx={{
          display: 'grid',
          gap: { xs: 3, md: 4 },
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          maxWidth: 900,
          mx: 'auto',
        }}
      >
        {ITEMS.map((item) => (
          <RevealItem key={item.key}>
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Box
                sx={{
                  flexShrink: 0,
                  width: 44,
                  height: 44,
                  borderRadius: 1.75,
                  display: 'grid',
                  placeItems: 'center',
                  color: 'success.dark',
                  bgcolor: 'success.lighter',
                }}
              >
                <Iconify icon={item.icon} size={22} />
              </Box>
              <Stack spacing={0.75}>
                <Typography variant="h6" component="h3">
                  {t(`home.trust.${item.key}.title`)}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t(`home.trust.${item.key}.text`)}
                </Typography>
              </Stack>
            </Stack>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
