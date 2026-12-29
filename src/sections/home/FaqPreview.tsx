'use client';

import NextLink from 'next/link';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';
import { getFaq } from '@/data/faq';

export function FaqPreview({ count = 5 }: { count?: number }) {
  const { locale, t } = useLocale();
  const items = getFaq(locale).slice(0, count);

  return (
    <Section neutral>
      <SectionHeading title={t('home.faq.title')} subtitle={t('home.faq.subtitle')} />
      <Reveal sx={{ maxWidth: 820, mx: 'auto' }}>
        {items.map((item, i) => (
          <Accordion key={i} defaultExpanded={i === 0}>
            <AccordionSummary expandIcon={<Iconify icon="chevronDown" size={20} />}>
              {/* The accordion's own <h3> wraps this; see FaqView. */}
              <Typography variant="subtitle1" component="span">
                {item.q}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2">{item.a}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
        <Stack alignItems="center" sx={{ mt: 5 }}>
          <Button
            variant="outlined"
            color="inherit"
            size="large"
            component={NextLink}
            href={route(locale, 'faq')}
            endIcon={<Iconify icon="arrowRight" size={18} />}
          >
            {t('common.seeAll')}
          </Button>
        </Stack>
      </Reveal>
    </Section>
  );
}
