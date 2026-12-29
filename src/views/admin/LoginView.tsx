'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { useAdminAuth } from '@/components/admin/AdminAuth';

/** Why the gate sent us here, in words the owner can act on. */
const REASONS: Record<string, { severity: 'info' | 'warning' | 'error'; text: string }> = {
  expiree: {
    severity: 'warning',
    text: 'Session expirée. Une connexion dure 8 heures, puis il faut la refaire.',
  },
  deconnexion: { severity: 'info', text: 'Vous êtes déconnecté.' },
  refuse: {
    severity: 'error',
    text: "Accès refusé : ce compte GitHub n'administre pas elGuichet. Seul le compte autorisé peut entrer.",
  },
};

/** Errors the OAuth callback can hand back. */
const ERRORS: Record<string, string> = {
  configuration:
    "La connexion GitHub n'est pas encore configurée sur ce déploiement : des variables manquent chez l’hébergeur.",
  'refus-github': 'Vous avez refusé la demande sur GitHub, ou GitHub l’a refusée.',
  'reponse-incomplete': 'GitHub a renvoyé une réponse incomplète. Réessayez.',
  'state-invalide':
    'Contrôle de sécurité échoué : la demande ne correspond pas à celle partie de ce navigateur. Recommencez ici.',
  'echange-refuse': 'GitHub a refusé de délivrer la connexion. Vérifiez le secret client chez l’hébergeur.',
  'identite-illisible': 'GitHub n’a pas voulu dire qui vous êtes. Réessayez.',
  'github-injoignable': 'GitHub est injoignable pour le moment. Réessayez dans un instant.',
  'compte-non-autorise': "Accès refusé : ce compte GitHub n'administre pas elGuichet.",
};

/**
 * The admin's front door.
 *
 * Nothing else in the admin renders until the middleware has seen a session
 * cookie, so this page is the only one a signed-out visitor can reach. One
 * button, no field: there is nothing to type and nothing to paste.
 */
export function LoginView() {
  const { oauthReady, missingConfig } = useAdminAuth();
  const [notice, setNotice] = useState<{ severity: 'info' | 'warning' | 'error'; text: string } | null>(null);
  const [next, setNext] = useState('/admin/');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const suite = params.get('suite');
    if (suite && suite.startsWith('/admin/') && !suite.startsWith('//')) setNext(suite);

    const reason = params.get('raison');
    const failure = params.get('erreur');
    if (failure) {
      const missing = params.get('manque');
      setNotice({
        severity: 'error',
        text: (ERRORS[failure] ?? `La connexion a échoué (${failure}).`) + (missing ? ` Manque : ${missing}.` : ''),
      });
    } else if (reason && REASONS[reason]) {
      setNotice(REASONS[reason]);
    }
  }, []);

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background: (theme) =>
          `radial-gradient(60rem 40rem at 50% -10%, ${theme.palette.primary.main}14, transparent 70%)`,
      }}
    >
      <Stack spacing={3} alignItems="center" sx={{ width: '100%', maxWidth: 440 }}>
        <Logo locale="fr" href="/" />

        <Card sx={{ p: { xs: 3, sm: 4 }, width: '100%', textAlign: 'center' }}>
          <Stack spacing={2.5} alignItems="center">
            <Box
              sx={{
                width: 56,
                height: 56,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                color: 'var(--eg-accent)',
                bgcolor: (theme) => `${theme.palette.primary.main}1f`,
              }}
            >
              <Iconify icon="lock" size={28} />
            </Box>

            <Stack spacing={0.75}>
              <Typography variant="h5" component="h1">
                Administration
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Réservée au compte GitHub autorisé. Rien n’est enregistré dans ce navigateur hormis un cookie de
                session chiffré.
              </Typography>
            </Stack>

            {notice ? (
              <Alert severity={notice.severity} sx={{ width: '100%', textAlign: 'start' }}>
                {notice.text}
              </Alert>
            ) : null}

            {oauthReady ? (
              <Button
                component="a"
                href={`/api/auth/login/?suite=${encodeURIComponent(next)}`}
                variant="contained"
                size="large"
                fullWidth
                startIcon={<Iconify icon="github" size={22} />}
              >
                Se connecter avec GitHub
              </Button>
            ) : (
              <Alert severity="warning" sx={{ width: '100%', textAlign: 'start' }}>
                La connexion GitHub n’est pas configurée sur ce déploiement.
                {missingConfig.length ? (
                  <>
                    {' '}
                    Variables manquantes sur Vercel : <strong>{missingConfig.join(', ')}</strong>.
                  </>
                ) : null}
              </Alert>
            )}

            <Typography variant="caption" sx={{ color: 'text.disabled' }}>
              <Box component="a" href="/" sx={{ color: 'inherit' }}>
                Retour à la boutique
              </Box>
            </Typography>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
