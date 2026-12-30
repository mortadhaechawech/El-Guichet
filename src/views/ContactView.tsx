'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { CONTACT, SOCIAL, WHATSAPP } from '@/config';
import { openingHours } from '@/lib/contact';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';
import { questionUrl } from '@/lib/order';
import { trackContactClick } from '@/lib/analytics';

const WHATSAPP_GREEN = '#25D366';

const SOCIAL_ICONS: Record<string, string> = {
  facebook: 'facebook',
  instagram: 'instagram',
  tiktok: 'tiktok',
  linkedin: 'briefcase',
};

export function ContactView() {
  const { locale, t, dict } = useLocale();
  const hours = openingHours(locale);
  const socials = Object.entries(SOCIAL).filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <>
      <PageHero title={t('contact.title')} subtitle={t('contact.subtitle')} crumbs={[{ label: t('nav.contact') }]} />

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            maxWidth: 900,
            mx: 'auto',
          }}
        >
          <Reveal sx={{ gridColumn: { md: 'span 2' } }}>
            <Card sx={{ p: { xs: 2.5, md: 4 } }}>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Box
                  aria-hidden
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    color: '#0B2B16',
                    bgcolor: WHATSAPP_GREEN,
                  }}
                >
                  <Iconify icon="whatsapp" size={26} />
                </Box>
                <Box>
                  <Typography variant="h6" component="h2">
                    {t('contact.whatsappTitle')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }} dir="ltr">
                    {WHATSAPP.display}
                  </Typography>
                </Box>
              </Stack>
              <Button
                size="large"
                variant="contained"
                href={questionUrl(dict, locale)}
                onClick={() => trackContactClick('contact')}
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

          {/* Second channel, right after WhatsApp: the owner asked for it there
              rather than below the opening hours, because it is a way to reach
              him and the hours are only information about one. The card spans
              the row when no opening hours are set, so it does not sit alone
              at half width. */}
          <Reveal sx={{ gridColumn: { md: hours ? 'auto' : 'span 2' } }}>
            <Card sx={{ p: { xs: 2.5, md: 3.5 }, height: '100%' }}>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                <Iconify icon="mail" size={20} sx={{ color: 'primary.main' }} />
                <Typography variant="subtitle1" component="h2">
                  {t('contact.emailTitle')}
                </Typography>
              </Stack>
              {/* dir="ltr" so the address is not reordered in Arabic. */}
              <Link
                href={`mailto:${CONTACT.email}`}
                variant="body2"
                dir="ltr"
                sx={{ display: { xs: 'inline-block', md: 'inline' }, py: { xs: 0.75, md: 0 } }}
              >
                {CONTACT.email}
              </Link>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {t('contact.emailReply')}
              </Typography>
            </Card>
          </Reveal>

          {hours ? (
            <Reveal>
              <Card sx={{ p: { xs: 2.5, md: 3.5 }, height: '100%' }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                  <Iconify icon="clock" size={20} sx={{ color: 'primary.main' }} />
                  <Typography variant="subtitle1" component="h2">
                    {t('contact.hoursTitle')}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {hours}
                </Typography>
              </Card>
            </Reveal>
          ) : null}

          {/*
            * Who is selling, how delivery works, and what happens to a refund.
            *
            * Added after Google Safe Browsing flagged the site as a deceptive
            * page. A shop that takes money has to say plainly who is behind
            * it and what the customer gets; a reviewer looks for exactly this
            * block, and so does a customer deciding whether to trust the
            * WhatsApp number above.
            */}
          <Reveal sx={{ gridColumn: { md: 'span 2' } }}>
            <Card sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <Iconify icon="briefcase" size={20} sx={{ color: 'primary.main' }} />
                    <Typography variant="subtitle1" component="h2">
                      {t('contact.operatorTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('contact.operatorBody')}
                  </Typography>
                </Box>

                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <Iconify icon="check" size={20} sx={{ color: 'primary.main' }} />
                    <Typography variant="subtitle1" component="h2">
                      {t('contact.deliveryTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('contact.deliveryBody')}
                  </Typography>
                </Box>

                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <Iconify icon="wallet" size={20} sx={{ color: 'primary.main' }} />
                    <Typography variant="subtitle1" component="h2">
                      {t('contact.refundTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    {t('contact.refundBody')}
                  </Typography>
                  <Link href={route(locale, 'refund')} variant="body2">
                    {t('contact.refundLink')}
                  </Link>
                </Box>
              </Stack>
            </Card>
          </Reveal>

          {socials.length ? (
            <Reveal sx={{ gridColumn: { md: 'span 2' } }}>
              <Card sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
                  {t('footer.followUs')}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                  {socials.map(([key, url]) => (
                    <Button
                      key={key}
                      variant="outlined"
                      color="inherit"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      startIcon={<Iconify icon={SOCIAL_ICONS[key] ?? 'globe'} size={18} />}
                      sx={{ textTransform: 'capitalize' }}
                    >
                      {key}
                    </Button>
                  ))}
                </Stack>
              </Card>
            </Reveal>
          ) : null}

          <Box sx={{ gridColumn: { md: 'span 2' } }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              {t('contact.formNote')}
            </Typography>
            <NoPasswordNote />
          </Box>
        </Box>
      </Container>
    </>
  );
}
