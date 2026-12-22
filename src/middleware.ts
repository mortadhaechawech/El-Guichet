import { NextResponse, type NextRequest } from 'next/server';

/**
 * Keeps every admin page behind the login page.
 *
 * This runs before the page is rendered, which is the whole point: the admin
 * used to open its dashboard and only then, once a `fetch` had answered, admit
 * that nobody was signed in. The owner saw the interface flash past and a
 * "connect to GitHub" banner take its place.
 *
 * It checks only that the session cookie is THERE, not that it is valid: the
 * cookie is sealed with AES-GCM and `node:crypto` is not available to the edge
 * runtime. That is deliberate and safe — this gate decides what to draw, never
 * what may be written. Every write still goes through /api/gh, which unseals
 * the cookie server-side and checks the account against the allow-list. A
 * forged cookie gets you the shape of a dashboard and not one byte of data.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/admin/connexion')) return NextResponse.next();
  if (request.cookies.has('eg_admin')) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = '/admin/connexion/';
  url.search = '';
  // Come back to the page that was asked for, once signed in.
  if (pathname !== '/admin/' && pathname !== '/admin') {
    url.searchParams.set('suite', pathname + search);
  }
  // A browser that has signed in before, with no session cookie left, has had
  // the cookie expire under it.
  if (request.cookies.has('eg_connu')) url.searchParams.set('raison', 'expiree');

  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
