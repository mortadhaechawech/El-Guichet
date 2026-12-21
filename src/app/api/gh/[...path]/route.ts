import { NextResponse } from 'next/server';
import { SESSION_COOKIE, readConfig, unseal } from '@/lib/adminSession';
import { REPO } from '@/lib/github';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';


/**
 * Paths this proxy will forward. Everything else is refused, whatever the
 * session says: a signed-in owner still has no reason to reach the rest of the
 * GitHub API from a page, and an XSS in /admin must not be able to either.
 *
 * `repo` is built from REPO so renaming the repository in one place cannot
 * leave a stale allow-list behind.
 */
function allowed(path: string): boolean {
  const repo = REPO.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [
    /^user$/,
    new RegExp(`^repos/${repo}$`),
    new RegExp(`^repos/${repo}/contents/[^?]*$`),
    new RegExp(`^repos/${repo}/commits$`),
    new RegExp(`^repos/${repo}/commits/[0-9a-f]{40}$`),
  ].some((pattern) => pattern.test(path));
}

/** Only what the admin actually does: read, write a file, delete a file. */
const METHODS = new Set(['GET', 'PUT', 'DELETE']);

const json = (body: unknown, status: number) =>
  NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });

async function proxy(request: Request, params: Promise<{ path: string[] }>) {
  if (!METHODS.has(request.method)) {
    return json({ message: 'Méthode non autorisée.' }, 405);
  }

  const { config } = readConfig();
  if (!config) {
    return json({ message: "La connexion GitHub n'est pas configurée sur ce déploiement." }, 503);
  }

  const session = unseal(
    request.headers.get('cookie')?.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`))?.[1],
    config.secret,
  );
  if (!session) {
    return json({ message: 'Session expirée ou absente. Reconnectez-vous.' }, 401);
  }

  const path = (await params).path.join('/');
  if (!allowed(path)) {
    return json({ message: `Chemin non autorisé : ${path}` }, 403);
  }

  const target = new URL(path, `${config.apiHost}/`);
  // The query is carried over for per_page / page / ref, but the path is not
  // taken from it, so a crafted query cannot escape the allow-list.
  target.search = new URL(request.url).search;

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
    upstream = await fetch(target, { method: request.method, headers, body, cache: 'no-store' });
  } catch {
    return json({ message: 'GitHub est injoignable.' }, 502);
  }

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
      'cache-control': 'no-store',
    },
  });
}

export async function GET(request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params);
}
export async function PUT(request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params);
}
export async function DELETE(request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params);
}
