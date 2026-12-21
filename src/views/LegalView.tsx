'use client';

import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { getLegal, type LegalDocId } from '@/data/legal';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';

const DATE_LOCALE: Record<string, string> = { fr: 'fr-TN', ar: 'ar-TN-u-nu-latn', en: 'en-GB' };

export function LegalView({ id }: { id: LegalDocId }) {
  const { locale, t } = useLocale();
  const doc = getLegal(locale, id);
  const updated = new Intl.DateTimeFormat(DATE_LOCALE[locale] ?? 'fr-TN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(doc.updated));

  return (
    <>
      <PageHero
        title={t(`legal.${id}.title`)}
        subtitle={t(`legal.${id}.subtitle`)}
        crumbs={[{ label: t(`legal.${id}.title`) }]}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary', pt: 1 }}>
          {t('legal.lastUpdated')} {updated}
        </Typography>
      </PageHero>

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Stack spacing={5} sx={{ maxWidth: 760, mx: 'auto' }}>
          {doc.sections.map((s) => (
            <Reveal key={s.heading} component="section">
              <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
                {s.heading}
              </Typography>

              {s.paragraphs?.map((p) => (
                <Typography key={p} variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                  {p}
                </Typography>
              ))}

              {s.bullets?.length ? (
                <Stack component="ul" spacing={1.25} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                  {s.bullets.map((b) => (
                    <Stack key={b} component="li" direction="row" spacing={1.5} alignItems="flex-start">
                      <Box sx={{ color: 'primary.main', mt: '3px', flexShrink: 0 }} aria-hidden>
                        <Iconify icon="check" size={16} />
                      </Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {b}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              ) : null}
            </Reveal>
          ))}
        </Stack>
      </Container>
    </>
  );
}
