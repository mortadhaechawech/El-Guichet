'use client';

import NextLink from 'next/link';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { sortedGuides } from '@/data/guides';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';
import { GuideCard } from '@/components/ui/GuideCard';

export function GuidesPreview() {
  const { locale, t } = useLocale();
  const guides = sortedGuides().slice(0, 3);
  if (!guides.length) return null;

  return (
    <Section neutral>
      <SectionHeading
        align="start"
        title={t('home.guides.title')}
        subtitle={t('home.guides.subtitle')}
        action={
          <Button
            variant="outlined"
            color="inherit"
            component={NextLink}
            href={route(locale, 'guides')}
            endIcon={<Iconify icon="arrowRight" size={16} />}
          >
            {t('common.seeAll')}
          </Button>
        }
      />
      <RevealGroup
        sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}
      >
        {guides.map((g) => (
          <RevealItem key={g.slug} variant="scaleIn" sx={{ height: '100%' }}>
            <GuideCard guide={g} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
