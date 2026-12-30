'use client';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
import { useLocale } from '@/components/providers/LocaleProvider';
import { sortedGuides } from '@/data/guides';
import { PageHero } from '@/components/ui/PageHero';
import { GuideCard } from '@/components/ui/GuideCard';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';

export function GuidesView() {
  const { t, locale } = useLocale();
  const guides = sortedGuides();

  return (
    <>
      <PageHero title={t('guides.title')} subtitle={t('guides.subtitle')} crumbs={[{ label: t('nav.guides') }]} />

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Typography variant="h2" component="h2" sx={visuallyHidden}>
          {t('guides.title')}
        </Typography>

        <RevealGroup
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          }}
        >
          {guides.map((g) => (
            <RevealItem key={g.slug} variant="scaleIn" sx={{ height: '100%' }}>
              <GuideCard locale={locale} guide={g} />
            </RevealItem>
          ))}
        </RevealGroup>
        <Box sx={{ height: 8 }} />
      </Container>
    </>
  );
}
