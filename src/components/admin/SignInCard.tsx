'use client';

import { useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import { Iconify } from '@/components/ui/Iconify';
import { REPO } from '@/lib/github';
import { useAdminAuth } from './AdminAuth';

const TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new';

/** Reasons the callback can send back, in words the owner can act on. */
const ERRORS: Record<string, string> = {
  configuration:
    "La connexion GitHub n'est pas encore configurée sur ce déploiement. Les variables d'environnement manquent sur Vercel.",
  'refus-github': 'Vous avez refusé la demande sur GitHub, ou GitHub l’a refusée.',
  'reponse-incomplete': 'GitHub a renvoyé une réponse incomplète. Réessayez.',
  'state-invalide':
    'Contrôle de sécurité échoué : la demande ne correspond pas à celle partie de ce navigateur. Recommencez depuis cette page.',
  'echange-refuse': 'GitHub a refusé de délivrer la connexion. Vérifiez le secret client dans les variables Vercel.',
  'identite-illisible': 'GitHub n’a pas voulu dire qui vous êtes. Réessayez.',
  'github-injoignable': 'GitHub est injoignable pour le moment. Réessayez dans un instant.',
  'compte-non-autorise':
    'Ce compte GitHub n’est pas autorisé à administrer elGuichet. Seul le compte de la liste blanche peut entrer.',
};

/**
 * Sign-in for the admin.
 *
 * The button is the whole thing: it goes to /api/auth/login, which sends you
 * to GitHub and back. The token never comes near this page — it stays in an
 * HttpOnly cookie that only /api/gh can read.
 *
 * The personal-access-token form underneath is the fallback from before the
 * button existed. It is hidden unless the page is opened with ?jeton=1, so it
 * is there if the GitHub App is ever misconfigured, without inviting anyone to
 * handle a token day to day.
 */
export function SignInCard() {
  const { status, identity, canWrite, error, method, expiresAt, oauthReady, missingConfig, signInWithToken, signOut } =
    useAdminAuth();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('jeton') === '1') setShowToken(true);
    const reason = params.get('erreur');
    if (reason) {
      const missing = params.get('manque');
      setCallbackError(
        (ERRORS[reason] ?? `La connexion a échoué (${reason}).`) + (missing ? ` Manque : ${missing}.` : ''),
      );
      // Clears the query so a refresh does not replay the error.
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const submit = async () => {
    setBusy(true);
    await signInWithToken(value);
    setBusy(false);
    setValue('');
  };

  if (status === 'signed-in') {
    return (
      <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              aria-hidden
              sx={{
                width: 42,
                height: 42,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color: canWrite ? 'success.main' : 'warning.main',
                bgcolor: (th) =>
                  canWrite
                    ? `rgba(${th.palette.success.mainChannel} / 0.14)`
                    : `rgba(${th.palette.warning.mainChannel} / 0.14)`,
              }}
            >
              <Iconify icon={canWrite ? 'check' : 'warning'} size={22} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {identity?.name || identity?.login}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {canWrite ? `Vous pouvez modifier ${REPO}.` : 'Connecté, mais sans droit d’écriture.'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                {method === 'session'
                  ? expiresAt
                    ? `Connexion GitHub — se termine à ${new Date(expiresAt * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`
                    : 'Connexion GitHub.'
                  : 'Connexion par jeton (secours).'}
              </Typography>
            </Box>
          </Stack>
          <Button
            onClick={signOut}
            color="inherit"
            variant="outlined"
            startIcon={<Iconify icon="signOut" size={18} />}
            sx={{ flexShrink: 0 }}
          >
            Se déconnecter
          </Button>
        </Stack>
        {error ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {error}
          </Alert>
        ) : null}
      </Card>
    );
  }

  return (
    <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            aria-hidden
            sx={{
              width: 42,
              height: 42,
              borderRadius: 1.5,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--eg-accent)',
              bgcolor: (th) => `rgba(${th.palette.primary.mainChannel} / 0.12)`,
            }}
          >
            <Iconify icon="lock" size={22} />
          </Box>
          <Box>
            <Typography variant="h6" component="h2">
              Se connecter
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Nécessaire uniquement pour enregistrer. La lecture fonctionne sans connexion.
            </Typography>
          </Box>
        </Stack>

        {callbackError ? <Alert severity="error">{callbackError}</Alert> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}

        {oauthReady ? (
          <Box>
            <Button
              variant="contained"
              size="large"
              href="/api/auth/login/"
              startIcon={<Iconify icon="github" size={20} />}
              fullWidth
              sx={{ py: 1.4 }}
            >
              Se connecter avec GitHub
            </Button>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1.25 }}>
              Un seul appui. Rien à copier, rien à retenir. La connexion dure 8 heures, puis se redemande.
            </Typography>
          </Box>
        ) : (
          <Alert severity="warning" icon={<Iconify icon="warning" size={20} />}>
            La connexion GitHub n&apos;est pas configurée sur ce déploiement.
            {missingConfig.length ? (
              <>
                {' '}
                Variables manquantes sur Vercel : <strong>{missingConfig.join(', ')}</strong>.
              </>
            ) : null}{' '}
            En attendant, la connexion par jeton reste disponible : ouvrez{' '}
            <Link href="?jeton=1">cette page avec ?jeton=1</Link>.
          </Alert>
        )}

        {showToken ? (
          <>
            <Divider>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Secours : jeton personnel
              </Typography>
            </Divider>

            <TextField
              label="Jeton d'accès GitHub"
              placeholder="github_pat_…"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && value.trim()) void submit();
              }}
              type="password"
              fullWidth
              autoComplete="off"
              spellCheck={false}
              slotProps={{ htmlInput: { 'aria-describedby': 'token-help' } }}
              helperText="Le jeton reste dans ce navigateur. Il n'est jamais écrit dans le site ni envoyé ailleurs qu'à GitHub."
              id="token-help"
            />

            <Box>
              <Button
                variant="outlined"
                color="inherit"
                onClick={submit}
                disabled={!value.trim() || busy || status === 'checking'}
                startIcon={<Iconify icon="check" size={18} />}
              >
                {busy || status === 'checking' ? 'Vérification…' : 'Se connecter avec ce jeton'}
              </Button>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Créer un jeton (2 minutes)
              </Typography>
              <Stack component="ol" spacing={0.75} sx={{ pl: 2.5, m: 0, color: 'text.secondary' }}>
                <Typography component="li" variant="body2">
                  Ouvrez{' '}
                  <Link href={TOKEN_URL} target="_blank" rel="noopener noreferrer">
                    github.com → Fine-grained tokens → Generate new token
                  </Link>
                  .
                </Typography>
                <Typography component="li" variant="body2">
                  <strong>Repository access</strong> : <em>Only select repositories</em> → <code>{REPO}</code>.
                </Typography>
                <Typography component="li" variant="body2">
                  <strong>Repository permissions</strong> : <em>Contents</em> → <strong>Read and write</strong>.
                  Laissez tout le reste sur <em>No access</em>.
                </Typography>
              </Stack>
            </Box>
          </>
        ) : null}
      </Stack>
    </Card>
  );
}
