'use client';

import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import { useLocale } from '@/components/providers/LocaleProvider';
import { getFaq } from '@/data/faq';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';
import { questionUrl } from '@/lib/order';

const WHATSAPP_GREEN = '#25D366';

export function FaqView() {
  const { locale, t, dict } = useLocale();
  const items = getFaq(locale);

  return (
    <>
      <PageHero title={t('faq.title')} subtitle={t('faq.subtitle')} crumbs={[{ label: t('nav.faq') }]} />

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Stack spacing={1.5} sx={{ maxWidth: 820, mx: 'auto' }}>
          {items.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.03}>
              {/* Every answer is in the HTML; the accordion only hides it visually. */}
              <Accordion defaultExpanded={i === 0} slotProps={{ heading: { component: 'h2' } }}>
                <AccordionSummary expandIcon={<Iconify icon="chevronDown" size={20} />}>
                  {/* The <h2> is the accordion's own heading wrapper, so this
                      stays a span and the outline reads h1 → h2. */}
                  <Typography variant="subtitle1" component="span">
                    {item.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    {item.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </Reveal>
          ))}

          <Reveal>
            <Card sx={{ p: { xs: 2.5, md: 4 }, mt: 3, textAlign: 'center' }}>
              <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
                {t('faq.stillQuestions')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
                {t('contact.subtitle')}
              </Typography>
              <Button
                size="large"
                variant="contained"
                href={questionUrl(dict, locale)}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<Iconify icon="whatsapp" size={20} />}
                sx={{
                  bgcolor: WHATSAPP_GREEN,
                  color: '#0B2B16',
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#1FBE5B', boxShadow: 'none' },
                }}
              >
                {t('common.askOnWhatsApp')}
              </Button>
            </Card>
          </Reveal>
        </Stack>
      </Container>
    </>
  );
}
