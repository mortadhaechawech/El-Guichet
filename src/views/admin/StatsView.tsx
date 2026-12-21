'use client';

import { useEffect, useRef, useState } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { Iconify } from '@/components/ui/Iconify';
import { ANALYTICS, EVENTS } from '@/config';

/**
 * The read-only Umami share link.
 *
 * It is public by design: a share link exposes the dashboard and nothing else —
 * no account, no token, no write access. It sits in the page at the owner's
 * request so the dashboard opens with no setup step. The cost is that anyone
 * who finds /admin/stats/ can read the traffic figures; to revoke it, turn
 * sharing off in Umami, which issues a new link.
 */
const SHARE_URL = 'https://cloud.umami.is/share/w3GoNNDBTlo2yDdV';

const READINGS = [
  { tab: 'Visitors / Views', meaning: 'Combien de personnes, et combien de pages vues. Sans cookie, donc sans bandeau.' },
  { tab: 'Pages', meaning: 'Les fiches les plus consultées. /boutique/chatgpt-plus/ vous dit quel produit attire.' },
  { tab: 'Referrers', meaning: "D'où viennent les visiteurs : Facebook, Google, lien direct…" },
  { tab: 'Countries / Devices', meaning: 'Pays, et téléphone contre ordinateur.' },
  { tab: 'Events', meaning: "Les clics sur les boutons WhatsApp. C'est l'onglet qui compte." },
];

export function StatsView() {
  const [blocked, setBlocked] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // There is no reliable way to detect a frame the far end refused, so simply
  // offer the way out if nothing has loaded after a few seconds.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let loaded = false;
    const onLoad = () => {
      loaded = true;
    };
    el.addEventListener('load', onLoad);
    const timer = window.setTimeout(() => setBlocked(!loaded), 6000);
    return () => {
      el.removeEventListener('load', onLoad);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <AdminPageHeader
        eyebrow="Audience"
        title="Statistiques"
        description="Visiteurs, pages vues, pays, appareils, sources de trafic — et surtout les clics sur « Commander sur WhatsApp », avec le produit et la formule."
        action={
          <Button
            component="a"
            href={SHARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="inherit"
            startIcon={<Iconify icon="external" size={18} />}
            fullWidth
          >
            Ouvrir dans un nouvel onglet
          </Button>
        }
      />

      {!ANALYTICS.enabled ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          La mesure d&apos;audience est désactivée dans <code>src/config.ts</code> : le site n&apos;envoie rien pour le
          moment, et ce tableau de bord restera vide.
        </Alert>
      ) : null}

      {blocked ? (
        <Alert severity="info" sx={{ mb: 3 }} icon={<Iconify icon="info" size={20} />}>
          Le tableau de bord ne s&apos;affiche pas dans le cadre ci-dessous ? Umami envoie un en-tête{' '}
          <code>X-Frame-Options</code> que certains navigateurs appliquent. Utilisez « Ouvrir dans un nouvel onglet » :
          les chiffres sont exactement les mêmes.
        </Alert>
      ) : null}

      <Card sx={{ p: { xs: 1, sm: 1.5 }, mb: 3, overflow: 'hidden' }}>
        <Box
          component="iframe"
          ref={frame}
          src={SHARE_URL}
          title="Tableau de bord Umami"
          referrerPolicy="no-referrer"
          sx={{
            width: '100%',
            height: { xs: 560, sm: 720, md: 860 },
            border: 0,
            borderRadius: 1.5,
            display: 'block',
            bgcolor: 'background.neutral',
          }}
        />
      </Card>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
            Lire les chiffres
          </Typography>
          <Stack divider={<Divider flexItem />} spacing={1.5}>
            {READINGS.map((r) => (
              <Box key={r.tab} sx={{ pt: 0.5 }}>
                <Typography variant="subtitle2">{r.tab}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {r.meaning}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
            Voir le produit et la formule
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Le comptage est dans <strong>Events → Overview</strong>, mais le détail est ailleurs :
          </Typography>
          <Stack component="ol" spacing={1} sx={{ pl: 2.5, m: 0, mb: 2.5, color: 'text.secondary' }}>
            <Typography component="li" variant="body2">
              Menu de gauche : <strong>Events</strong> → <strong>Properties</strong>.
            </Typography>
            <Typography component="li" variant="body2">
              Champ <em>Event</em> : choisissez <code>{EVENTS.order}</code>.
            </Typography>
            <Typography component="li" variant="body2">
              Le tableau liste une ligne par clic, avec <code>produit</code>, <code>formule</code>, <code>prix</code> et
              l&apos;heure.
            </Typography>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Stack spacing={1.5}>
            <Box>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace' }}>
                {EVENTS.order}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Un clic sur « Commander sur WhatsApp » depuis une fiche produit. Propriétés : produit, formule, prix.
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace' }}>
                {EVENTS.contact}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Un clic sur un bouton WhatsApp général. Propriété <code>source</code> : en-tête, bouton flottant, barre
                mobile, pied de page, page contact.
              </Typography>
            </Box>
          </Stack>

          <Alert severity="info" icon={<Iconify icon="info" size={20} />} sx={{ mt: 2.5 }}>
            Pages vues ÷ <code>{EVENTS.order}</code> = votre taux de conversion par produit. Un produit très vu mais
            jamais commandé, c&apos;est souvent un problème de prix.
          </Alert>
        </Card>
      </Box>
    </>
  );
}
