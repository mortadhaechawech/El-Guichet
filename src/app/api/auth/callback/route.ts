import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  MARKER_COOKIE,
  MARKER_MAX_AGE,
  NEXT_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  STATE_COOKIE,
  safeNext,
  cookieOptions,
  isSecureRequest,
  readConfig,
  sameState,
  seal,
} from '@/lib/adminSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function fail(request: Request, reason: string) {
  // Back to the login page, never to a dashboard the visitor cannot have.
  const response = NextResponse.redirect(new URL(`/admin/connexion/?erreur=${reason}`, request.url));
  // Whatever went wrong, the attempt is over: the state must not be reusable.
  response.cookies.delete({ name: STATE_COOKIE, path: '/api/auth' });
  response.cookies.delete({ name: NEXT_COOKIE, path: '/api/auth' });
  return response;
}

/**
 * Finishes the GitHub sign-in.
 *
 * Four things have to hold before a session exists: the state matches the
 * cookie, GitHub accepts the code, the token identifies a real user, and that
 * user is on the allow-list. Anything else lands back on /admin with a reason
 * and no cookie.
 */
export async function GET(request: Request) {
  const { config } = readConfig();
  if (!config) return fail(request, 'configuration');

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  if (url.searchParams.get('error')) return fail(request, 'refus-github');
  if (!code || !state) return fail(request, 'reponse-incomplete');

  const expected = request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${STATE_COOKIE}=`))
    ?.slice(STATE_COOKIE.length + 1);

  if (!sameState(state, expected)) return fail(request, 'state-invalide');

  let token: string;
  try {
    const exchange = await fetch(`${config.oauthHost}/login/oauth/access_token`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: new URL('/api/auth/callback/', request.url).toString(),
      }),
      cache: 'no-store',
    });
    const payload = (await exchange.json()) as { access_token?: string; error?: string };
    if (!exchange.ok || !payload.access_token) return fail(request, 'echange-refuse');
    token = payload.access_token;
  } catch {
    return fail(request, 'github-injoignable');
  }

  let login: string;
  try {
    const who = await fetch(`${config.apiHost}/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      cache: 'no-store',
    });
    if (!who.ok) return fail(request, 'identite-illisible');
    login = ((await who.json()) as { login?: string }).login ?? '';
  } catch {
    return fail(request, 'github-injoignable');
  }

  if (!login || !config.allowed.includes(login.toLowerCase())) {
    return fail(request, 'compte-non-autorise');
  }

  // Straight to whatever was asked for before the detour through GitHub.
  const destination = safeNext((await cookies()).get(NEXT_COOKIE)?.value);
  const response = NextResponse.redirect(new URL(destination, request.url));
  const secure = isSecureRequest(request);
  response.cookies.set(
    SESSION_COOKIE,
    seal({ login, token, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE }, config.secret),
    cookieOptions(secure, SESSION_MAX_AGE),
  );
  // Outlives the session on purpose: it is how the login page knows to say
  // "session expired" rather than greeting a stranger.
  response.cookies.set(MARKER_COOKIE, '1', { ...cookieOptions(secure, MARKER_MAX_AGE), httpOnly: false });
  response.cookies.delete({ name: STATE_COOKIE, path: '/api/auth' });
  response.cookies.delete({ name: NEXT_COOKIE, path: '/api/auth' });
  return response;
}
