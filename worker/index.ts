/**
 * The whole server side of elGuichet on Cloudflare — and nothing more.
 *
 * The public site is a static export served by Cloudflare's asset layer, which
 * does NOT start this Worker: a visitor reading a product page costs zero
 * invocations and zero CPU. That is the entire point of this file's existence
 * being so narrow. Only the paths listed under `run_worker_first` in
 * wrangler.jsonc reach it:
 *
 *   /api/*      the five admin endpoints, ported from src/app/api
 *   /admin, /admin/*   the sign-in gate that used to be src/middleware.ts
 *   the Search Console file, for the reason given at SEARCH_CONSOLE_FILE
 *
 * The session logic itself is NOT reimplemented here: it is imported from
 * src/lib/adminSession.ts, the same file the Vercel route handlers use, so the
 * two targets can never drift apart on how a cookie is sealed or read.
 */
import {
  LOGIN_PATH,
  MARKER_COOKIE,
  MARKER_MAX_AGE,
  NEXT_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  STATE_COOKIE,
  STATE_MAX_AGE,
  newState,
  readConfig,
  safeNext,
  sameState,
  seal,
  unseal,
} from '../src/lib/adminSession';
import { REPO } from '../src/lib/github';

export interface Env {
  ASSETS: Fetcher;
}

/**
 * Google verifies the site by fetching this file and expects 200 at this exact
 * path. Handing the original Request to the asset binding makes the asset
 * layer apply its trailing-slash rule, which strips the `.html` and answers
 * 307; a freshly built URL does not. Measured, not assumed.
 */
const SEARCH_CONSOLE_FILE = '/google328d8f709c4ea42b.html';

/* ------------------------------------------------------------------ cookies */

type CookieOptions = {
  maxAge: number;
  path?: string;
  httpOnly?: boolean;
  secure: boolean;
};

function serializeCookie(name: string, value: string, options: CookieOptions): string {
  const parts = [`${name}=${value}`, `Path=${options.path ?? '/'}`, `Max-Age=${options.maxAge}`, 'SameSite=Lax'];
  if (options.httpOnly !== false) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}

function clearCookie(name: string, path: string, secure: boolean): string {
  return serializeCookie(name, '', { maxAge: 0, path, secure });
}

function readCookie(request: Request, name: string): string | undefined {
  return request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function isSecure(url: URL): boolean {
  return url.protocol === 'https:';
}

/* ---------------------------------------------------------------- responses */

const noStore = { 'cache-control': 'no-store' };

function json(body: unknown, status = 200, cookies: string[] = []): Response {
  const headers = new Headers({ 'content-type': 'application/json', ...noStore });
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/** 307 to match what `NextResponse.redirect` produces on the Vercel target. */
function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ location, ...noStore });
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  return new Response(null, { status: 307, headers });
}

/* --------------------------------------------------------------- /api/auth/ */

function startLogin(request: Request, url: URL): Response {
  const { config, missing } = readConfig();
  if (!config) {
    const missed = encodeURIComponent(missing.join(', '));
    return redirect(new URL(`${LOGIN_PATH}?erreur=configuration&manque=${missed}`, url.origin).toString());
  }

  const state = newState();
  const authorize = new URL(`${config.oauthHost}/login/oauth/authorize`);
  authorize.searchParams.set('client_id', config.clientId);
  authorize.searchParams.set('redirect_uri', new URL('/api/auth/callback/', url.origin).toString());
  authorize.searchParams.set('state', state);

  const secure = isSecure(url);
  return redirect(authorize.toString(), [
    serializeCookie(STATE_COOKIE, state, { maxAge: STATE_MAX_AGE, path: '/api/auth', secure }),
    // Where to land afterwards. It rides in a cookie rather than in the GitHub
    // `state`, so the state stays a pure random value with nothing to parse.
    serializeCookie(NEXT_COOKIE, safeNext(url.searchParams.get('suite')), {
      maxAge: STATE_MAX_AGE,
      path: '/api/auth',
      secure,
    }),
  ]);
}

function failCallback(url: URL, reason: string): Response {
  const secure = isSecure(url);
  return redirect(new URL(`${LOGIN_PATH}?erreur=${reason}`, url.origin).toString(), [
    // Whatever went wrong, the attempt is over: the state must not be reusable.
    clearCookie(STATE_COOKIE, '/api/auth', secure),
    clearCookie(NEXT_COOKIE, '/api/auth', secure),
  ]);
}

/**
 * Four things have to hold before a session exists: the state matches the
 * cookie, GitHub accepts the code, the token identifies a real user, and that
 * user is on the allow-list. Anything else lands back on the login page with a
 * reason and no cookie.
 */
async function finishLogin(request: Request, url: URL): Promise<Response> {
  const { config } = readConfig();
  if (!config) return failCallback(url, 'configuration');

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (url.searchParams.get('error')) return failCallback(url, 'refus-github');
  if (!code || !state) return failCallback(url, 'reponse-incomplete');
  if (!sameState(state, readCookie(request, STATE_COOKIE))) return failCallback(url, 'state-invalide');

  let token: string;
  try {
    const exchange = await fetch(`${config.oauthHost}/login/oauth/access_token`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: new URL('/api/auth/callback/', url.origin).toString(),
      }),
    });
    const payload = (await exchange.json()) as { access_token?: string };
    if (!exchange.ok || !payload.access_token) return failCallback(url, 'echange-refuse');
    token = payload.access_token;
  } catch {
    return failCallback(url, 'github-injoignable');
  }

  let login: string;
  try {
    const who = await fetch(`${config.apiHost}/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'elGuichet-admin',
      },
    });
    if (!who.ok) return failCallback(url, 'identite-illisible');
    login = ((await who.json()) as { login?: string }).login ?? '';
  } catch {
    return failCallback(url, 'github-injoignable');
  }

  if (!login || !config.allowed.includes(login.toLowerCase())) {
    return failCallback(url, 'compte-non-autorise');
  }

  const secure = isSecure(url);
  const destination = safeNext(readCookie(request, NEXT_COOKIE));
  return redirect(new URL(destination, url.origin).toString(), [
    serializeCookie(
      SESSION_COOKIE,
      seal({ login, token, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE }, config.secret),
      { maxAge: SESSION_MAX_AGE, secure },
    ),
    // Outlives the session on purpose: it is how the login page knows to say
    // "session expired" rather than greeting a stranger.
    serializeCookie(MARKER_COOKIE, '1', { maxAge: MARKER_MAX_AGE, secure, httpOnly: false }),
    clearCookie(STATE_COOKIE, '/api/auth', secure),
    clearCookie(NEXT_COOKIE, '/api/auth', secure),
  ]);
}

/** POST only: a GET would let any page log the owner out by embedding an image. */
function signOut(url: URL): Response {
  const secure = isSecure(url);
  return json({ signedIn: false }, 200, [
    clearCookie(SESSION_COOKIE, '/', secure),
    clearCookie(STATE_COOKIE, '/api/auth', secure),
    // Dropped as well: signing out on purpose is not an expiry, and the login
    // page should not claim it was one.
    clearCookie(MARKER_COOKIE, '/', secure),
  ]);
}

/** Who is signed in — never the token, which no browser can ever read. */
function describeSession(request: Request): Response {
  const { config, missing } = readConfig();
  const body: Record<string, unknown> = { signedIn: false };
  if (!config) {
    body.configured = false;
    body.missing = missing;
    return json(body);
  }
  body.configured = true;
  const session = unseal(readCookie(request, SESSION_COOKIE), config.secret);
  if (session) {
    body.signedIn = true;
    body.login = session.login;
    body.expiresAt = session.exp;
  }
  return json(body);
}

/* ------------------------------------------------------------------ /api/gh */

/**
 * Paths this proxy will forward. Everything else is refused, whatever the
 * session says: a signed-in owner still has no reason to reach the rest of the
 * GitHub API from a page, and an XSS in /admin must not be able to either.
 */
function allowedGitHubPath(path: string): boolean {
  const repo = REPO.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [
    new RegExp(`^repos/${repo}$`),
    new RegExp(`^repos/${repo}/contents/[^?]*$`),
    new RegExp(`^repos/${repo}/commits$`),
    new RegExp(`^repos/${repo}/commits/[0-9a-f]{40}$`),
  ].some((pattern) => pattern.test(path));
}

/** Only what the admin actually does: read, write a file, delete a file. */
const GITHUB_METHODS = new Set(['GET', 'PUT', 'DELETE']);

async function proxyGitHub(request: Request, url: URL): Promise<Response> {
  if (!GITHUB_METHODS.has(request.method)) {
    return json({ message: 'Méthode non autorisée.' }, 405);
  }

  const { config } = readConfig();
  if (!config) {
    return json({ message: "La connexion GitHub n'est pas configurée sur ce déploiement." }, 503);
  }

  const session = unseal(readCookie(request, SESSION_COOKIE), config.secret);
  if (!session) {
    return json({ message: 'Session expirée ou absente. Reconnectez-vous.' }, 401);
  }

  const path = url.pathname.replace(/^\/api\/gh\//, '').replace(/\/$/, '');
  if (!allowedGitHubPath(path)) {
    return json({ message: `Chemin non autorisé : ${path}` }, 403);
  }

  const target = new URL(path, `${config.apiHost}/`);
  // The query is carried over for per_page / page / ref, but the path is not
  // taken from it, so a crafted query cannot escape the allow-list.
  target.search = url.search;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${session.token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'elGuichet-admin',
  };

  let body: string | undefined;
  if (request.method !== 'GET') {
    body = await request.text();
    headers['Content-Type'] = 'application/json';
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, { method: request.method, headers, body });
  } catch {
    return json({ message: 'GitHub est injoignable.' }, 502);
  }

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
      ...noStore,
    },
  });
}

/* ------------------------------------------------------------------- 410 */

/*
 * The TV & IPTV catalogue, withdrawn from sale.
 *
 * These pages were indexed, so they need an answer that says "removed on
 * purpose, stop asking" rather than "not found": a 404 leaves a URL in
 * Search Console for months, a 410 drops it at the next crawl. No redirect
 * either — sending someone looking for an IPTV server to the shop would be
 * a bait and switch, and Google reads a mass redirect of removed pages as
 * soft-404 anyway.
 *
 * The products are also `hidden` in the catalogue, so nothing links here and
 * no page is exported: this only answers the old URLs and the crawlers that
 * still hold them.
 */
const GONE_SLUGS = [
  // The grouped page that preceded the 17 individual ones. Its URL was
  // indexed and used to redirect to the category; both are gone now.
  'iptv-12-mois',
  'ibo-pro-player',
  'iptv-24-tv',
  'iptv-avatar',
  'iptv-bueno',
  'iptv-challenge-pro',
  'iptv-dmtn',
  'iptv-esp',
  'iptv-fox',
  'iptv-iplex',
  'iptv-mm-tv',
  'iptv-nova',
  'iptv-orca-pro',
  'iptv-prince',
  'iptv-smart-x2',
  'iptv-sonic',
  'iptv-waka-tv',
  'iptv-wiplay',
];

/** The three locales share one path shape; `fr` is served at the root. */
function goneLocale(path: string): 'fr' | 'en' | 'ar' {
  if (path.startsWith('/en/')) return 'en';
  if (path.startsWith('/ar/')) return 'ar';
  return 'fr';
}

/** True for a withdrawn product page or the withdrawn category, any locale. */
function isGone(path: string): boolean {
  const rest = path.replace(/^\/(en|ar)(?=\/)/, '').replace(/\/+$/, '');
  if (rest === '/boutique/categorie/tv-iptv') return true;
  const m = /^\/boutique\/([^/]+)$/.exec(rest);
  return m !== null && GONE_SLUGS.includes(m[1]);
}

const GONE_PAGE: Record<'fr' | 'en' | 'ar', { lang: string; dir: string; title: string; body: string; link: string }> = {
  fr: {
    lang: 'fr', dir: 'ltr',
    title: 'Page supprimée',
    body: 'Cette page a été supprimée définitivement. Nous ne vendons plus d’abonnement TV.',
    link: 'Voir la boutique',
  },
  en: {
    lang: 'en', dir: 'ltr',
    title: 'Page removed',
    body: 'This page has been permanently removed. We no longer sell TV subscriptions.',
    link: 'Go to the shop',
  },
  ar: {
    lang: 'ar', dir: 'rtl',
    title: 'صفحة محذوفة',
    body: 'حُذفت هذه الصفحة نهائيًا. لم نعد نبيع اشتراكات التلفزة.',
    link: 'إلى المتجر',
  },
};

/*
 * A page, not a bare status line: a visitor arriving from an old link or a
 * search result should read a sentence and find the way back, in their own
 * language. Self-contained on purpose — it must not depend on a build.
 */
function gone(path: string): Response {
  const locale = goneLocale(path);
  const t = GONE_PAGE[locale];
  const home = locale === 'fr' ? '/boutique/' : `/${locale}/boutique/`;
  const html = `<!doctype html><html lang="${t.lang}" dir="${t.dir}"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width, initial-scale=1">`
    + `<meta name="robots" content="noindex">`
    + `<title>${t.title} · elGuichet</title>`
    + `<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;`
    + `font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;`
    + `background:#fff;color:#1c252e;text-align:center;padding:24px}`
    + `main{max-width:32rem}h1{font-size:1.5rem;margin:0 0 .75rem}`
    + `p{margin:0 0 1.5rem;color:#637381;line-height:1.6}`
    + `a{display:inline-block;padding:.75rem 1.5rem;border-radius:8px;background:#1c252e;`
    + `color:#fff;text-decoration:none;font-weight:600}</style></head>`
    + `<body><main><h1>${t.title}</h1><p>${t.body}</p><a href="${home}">${t.link}</a></main></body></html>`;
  return new Response(html, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      // Long enough that a crawler does not come back every day, short
      // enough that the page can be given a different answer later.
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

/* ------------------------------------------------------------- /admin gate */

/**
 * Keeps every admin page behind the login page, exactly as src/middleware.ts
 * does on the Vercel target.
 *
 * It checks only that the session cookie is THERE, not that it is valid: this
 * gate decides what to draw, never what may be written. Every write still goes
 * through /api/gh, which unseals the cookie and checks the account against the
 * allow-list. A forged cookie gets you the shape of a dashboard and not one
 * byte of data.
 */
function gateAdmin(request: Request, url: URL, env: Env): Response | Promise<Response> {
  if (url.pathname.startsWith('/admin/connexion')) return env.ASSETS.fetch(request);
  if (readCookie(request, SESSION_COOKIE) !== undefined) return env.ASSETS.fetch(request);

  const target = new URL(LOGIN_PATH, url.origin);
  // Come back to the page that was asked for, once signed in.
  if (url.pathname !== '/admin/' && url.pathname !== '/admin') {
    target.searchParams.set('suite', url.pathname + url.search);
  }
  // A browser that has signed in before, with no session cookie left, has had
  // the cookie expire under it.
  if (readCookie(request, MARKER_COOKIE) !== undefined) target.searchParams.set('raison', 'expiree');
  return redirect(target.toString());
}

/* ----------------------------------------------------------------- headers */

// The security headers for everything the Worker answers.
//
// public/_headers covers the pages the asset layer serves, but NOT these: a
// response this Worker builds itself never passes through those rules, and for
// /admin the rules would actively hurt. The admin CSP differs from the public
// one — it allows blob: images and the Umami frame, and forbids the Umami
// script — and a response carrying two Content-Security-Policy headers is
// enforced as their intersection, which would block the admin's image previews.
// So these are `set`, replacing anything the asset layer attached.
//
// Values are copied from vercel.json and must stay in step with it while Vercel
// is kept as the fallback.

const PERMISSIONS_POLICY = [
  'accelerometer=()', 'ambient-light-sensor=()', 'autoplay=()', 'browsing-topics=()',
  'camera=()', 'display-capture=()', 'encrypted-media=()', 'fullscreen=(self)',
  'geolocation=()', 'gyroscope=()', 'interest-cohort=()', 'magnetometer=()',
  'microphone=()', 'midi=()', 'payment=()', 'publickey-credentials-get=()',
  'screen-wake-lock=()', 'serial=()', 'usb=()', 'xr-spatial-tracking=()',
].join(', ');

const ADMIN_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "media-src 'none'",
  "worker-src 'self'",
  'frame-src https://cloud.umami.is',
  'upgrade-insecure-requests',
].join('; ');

const ADMIN_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': PERMISSIONS_POLICY,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': ADMIN_CSP,
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, must-revalidate',
};

const API_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, max-age=0',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

/** Returns `response` with the right header set for `path`, as a new Response. */
function applySecurity(response: Response, path: string): Response {
  const set =
    path === '/admin' || path.startsWith('/admin/')
      ? ADMIN_HEADERS
      : path.startsWith('/api/')
        ? API_HEADERS
        : null;
  if (set === null) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(set)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/* -------------------------------------------------------------------- entry */

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    return applySecurity(await route(request, env, url, path), path);
  },
};

async function route(request: Request, env: Env, url: URL, path: string): Promise<Response> {

    if (path === SEARCH_CONSOLE_FILE) {
      return env.ASSETS.fetch(new URL(path, url.origin));
    }

    if (path === '/api/auth/login' || path === '/api/auth/login/') {
      return startLogin(request, url);
    }
    if (path === '/api/auth/callback' || path === '/api/auth/callback/') {
      return finishLogin(request, url);
    }
    if (path === '/api/auth/session' || path === '/api/auth/session/') {
      return describeSession(request);
    }
    if (path === '/api/auth/logout' || path === '/api/auth/logout/') {
      if (request.method !== 'POST') return json({ message: 'Méthode non autorisée.' }, 405);
      return signOut(url);
    }
    if (path.startsWith('/api/gh/')) {
      return proxyGitHub(request, url);
    }
    if (path.startsWith('/api/')) {
      return json({ message: 'Route inconnue.' }, 404);
    }

    if (isGone(path)) {
      return gone(path);
    }

    if (path === '/admin' || path.startsWith('/admin/')) {
      return gateAdmin(request, url, env);
    }

    // Not reached in normal operation: run_worker_first lists only the paths
    // above. Serving the asset is the safe answer if that list ever widens.
    return env.ASSETS.fetch(request);
}

export default worker;
