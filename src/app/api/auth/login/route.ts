import { NextResponse } from 'next/server';
import {
  NEXT_COOKIE,
  STATE_COOKIE,
  STATE_MAX_AGE,
  safeNext,
  cookieOptions,
  isSecureRequest,
  newState,
  readConfig,
} from '@/lib/adminSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Starts the GitHub sign-in.
 *
 * The client id is read here rather than shipped to the browser, so nothing
 * about the app is in the bundle. The `state` is random per attempt and is
 * stored in an HttpOnly cookie; the callback refuses any code that comes back
 * with a state that does not match, which is what stops a forged callback
 * from signing someone in.
 */
export async function GET(request: Request) {
  const { config, missing } = readConfig();
  if (!config) {
    return NextResponse.redirect(
      new URL(
        `/admin/connexion/?erreur=configuration&manque=${encodeURIComponent(missing.join(', '))}`,
        request.url,
      ),
    );
  }

  const state = newState();
  const redirectUri = new URL('/api/auth/callback/', request.url);

  const authorize = new URL(`${config.oauthHost}/login/oauth/authorize`);
  authorize.searchParams.set('client_id', config.clientId);
  authorize.searchParams.set('redirect_uri', redirectUri.toString());
  authorize.searchParams.set('state', state);

  const response = NextResponse.redirect(authorize.toString());
  const secure = isSecureRequest(request);
  response.cookies.set(STATE_COOKIE, state, cookieOptions(secure, STATE_MAX_AGE, '/api/auth'));
  // Where to land afterwards. It rides in a cookie rather than in the GitHub
  // `state`, so the state stays a pure random value with nothing to parse.
  response.cookies.set(
    NEXT_COOKIE,
    safeNext(new URL(request.url).searchParams.get('suite')),
    cookieOptions(secure, STATE_MAX_AGE, '/api/auth'),
  );
  return response;
}
