import { NextResponse } from 'next/server';
import { SESSION_COOKIE, readConfig, unseal } from '@/lib/adminSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Who is signed in, for the admin to render its header.
 *
 * It answers with the login and when the session runs out — never with the
 * token. There is no way to read the token from the browser at all; that is
 * the point of routing GitHub through /api/gh.
 */
export async function GET(request: Request) {
  const { config, missing } = readConfig();
  const body: Record<string, unknown> = { signedIn: false };

  if (!config) {
    body.configured = false;
    body.missing = missing;
    return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } });
  }

  body.configured = true;
  const session = unseal(request.headers.get('cookie')?.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`))?.[1], config.secret);
  if (session) {
    body.signedIn = true;
    body.login = session.login;
    body.expiresAt = session.exp;
  }
  return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } });
}
