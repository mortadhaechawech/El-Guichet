import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * The admin session: a GitHub user-to-server token, encrypted into a cookie.
 *
 * The cookie is HttpOnly, so the token is never readable from JavaScript and
 * never reaches the bundle. Requests to GitHub go through /api/gh, which
 * decrypts the cookie server-side and adds the Authorization header there.
 *
 * It is ENCRYPTED, not merely signed: a signed cookie would still show the
 * token to anyone who opened dev tools.
 */

export const SESSION_COOKIE = 'eg_admin';
export const STATE_COOKIE = 'eg_oauth_state';
/**
 * Not secret, not HttpOnly: it only records that this browser has signed in
 * before. It is what lets the login page tell "your session ran out" from
 * "you have never signed in" once the browser has dropped the session cookie
 * on its own, which is the only trace left of an expiry.
 */
export const NEXT_COOKIE = 'eg_suite';
export const MARKER_COOKIE = 'eg_connu';
export const MARKER_MAX_AGE = 30 * 24 * 60 * 60;

/** The one admin page that does not need a session. */
export const LOGIN_PATH = '/admin/connexion/';

/**
 * Where to go after signing in.
 *
 * Only a path inside the admin is allowed, and never the login page itself:
 * taking the raw query value would turn this into an open redirect, where a
 * crafted link signs the owner in and lands them on someone else's site.
 */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith('/admin/') || value.startsWith('//')) return '/admin/';
  if (value.startsWith(LOGIN_PATH)) return '/admin/';
  return value;
}

/** How long a sign-in lasts before GitHub has to be asked again. */
export const SESSION_MAX_AGE = 8 * 60 * 60;

/** How long the OAuth round trip may take. */
export const STATE_MAX_AGE = 10 * 60;

export type Session = {
  /** GitHub login, already checked against the allow-list. */
  login: string;
  /** GitHub user-to-server token. */
  token: string;
  /** Unix seconds: when this session stops being accepted. */
  exp: number;
};

export type Config = {
  clientId: string;
  clientSecret: string;
  secret: string;
  allowed: string[];
  /** github.com, unless a test points it elsewhere. */
  oauthHost: string;
  /** api.github.com, unless a test points it elsewhere. */
  apiHost: string;
};

/**
 * Reads the configuration from the environment.
 *
 * Returns a list of what is missing rather than throwing, so a misconfigured
 * deployment can say which variable to set instead of returning a blank 500.
 */
export function readConfig(): { config: Config | null; missing: string[] } {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID?.trim() ?? '';
  const clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET?.trim() ?? '';
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() ?? '';
  const allowedRaw = process.env.ADMIN_GITHUB_LOGIN?.trim() ?? '';

  const missing: string[] = [];
  if (!clientId) missing.push('GITHUB_OAUTH_CLIENT_ID');
  if (!clientSecret) missing.push('GITHUB_OAUTH_CLIENT_SECRET');
  if (secret.length < 32) missing.push('ADMIN_SESSION_SECRET (32 caractères minimum)');
  if (!allowedRaw) missing.push('ADMIN_GITHUB_LOGIN');
  if (missing.length) return { config: null, missing };

  return {
    config: {
      clientId,
      clientSecret,
      secret,
      // Overridable so the sign-in can be exercised end to end against a
      // stand-in GitHub. Unset in production, which is every real deployment.
      oauthHost: process.env.GITHUB_OAUTH_HOST?.trim() || 'https://github.com',
      apiHost: process.env.GITHUB_API_HOST?.trim() || 'https://api.github.com',
      allowed: allowedRaw
        .split(',')
        .map((name) => name.trim().toLowerCase())
        .filter(Boolean),
    },
    missing: [],
  };
}

function keyFrom(secret: string): Buffer {
  return createHash('sha256').update(secret, 'utf8').digest();
}

/** iv (12) | tag (16) | ciphertext, base64url. */
export function seal(session: Session, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFrom(secret), iv);
  const body = Buffer.concat([
    cipher.update(JSON.stringify(session), 'utf8'),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

/** Returns null for anything that is not a valid, unexpired session. */
export function unseal(value: string | undefined, secret: string): Session | null {
  if (!value) return null;
  try {
    const raw = Buffer.from(value, 'base64url');
    if (raw.length < 29) return null;
    const decipher = createDecipheriv('aes-256-gcm', keyFrom(secret), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const text = Buffer.concat([
      decipher.update(raw.subarray(28)),
      decipher.final(),
    ]).toString('utf8');
    const session = JSON.parse(text) as Session;
    if (typeof session.login !== 'string' || typeof session.token !== 'string') return null;
    if (typeof session.exp !== 'number' || session.exp <= Math.floor(Date.now() / 1000)) return null;
    return session;
  } catch {
    // A tampered, truncated or stale-secret cookie decrypts to nothing.
    return null;
  }
}

/** Constant-time compare, so a wrong state cannot be guessed a byte at a time. */
export function sameState(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function newState(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Cookie attributes. Secure is dropped on localhost only, where there is no
 * HTTPS and the browser would refuse the cookie outright.
 */
export function cookieOptions(secure: boolean, maxAge: number, path = '/') {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path,
    maxAge,
  };
}

export function isSecureRequest(request: Request): boolean {
  const url = new URL(request.url);
  return url.protocol === 'https:' || (request.headers.get('x-forwarded-proto') ?? '') === 'https';
}
