'use client';

import { useState } from 'react';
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

/**
 * Sign-in with a GitHub personal access token.
 *
 * No OAuth app and no auth server exist, by design: this site is a static
 * export with no backend of any kind. The token is typed here, kept in this
 * browser's localStorage, and sent only to api.github.com.
 */
export function SignInCard() {
  const { status, identity, canWrite, error, signIn, signOut } = useAdminAuth();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await signIn(value);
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

        {error ? <Alert severity="error">{error}</Alert> : null}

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
            variant="contained"
            onClick={submit}
            disabled={!value.trim() || busy || status === 'checking'}
            startIcon={<Iconify icon="check" size={18} />}
          >
            {busy || status === 'checking' ? 'Vérification…' : 'Se connecter'}
          </Button>
        </Box>

        <Divider />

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
              <strong>Repository permissions</strong> : <em>Contents</em> → <strong>Read and write</strong>. Laissez tout
              le reste sur <em>No access</em>.
            </Typography>
            <Typography component="li" variant="body2">
              Choisissez une expiration, générez, puis copiez le jeton et collez-le ci-dessus.
            </Typography>
          </Stack>
          <Alert severity="info" icon={<Iconify icon="info" size={20} />} sx={{ mt: 2 }}>
            C&apos;est le seul droit nécessaire. Un jeton limité à ce dépôt et à <em>Contents</em> ne peut rien faire
            d&apos;autre sur votre compte GitHub.
          </Alert>
        </Box>
      </Stack>
    </Card>
  );
}
