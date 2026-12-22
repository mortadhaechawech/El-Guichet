import { NextResponse } from 'next/server';
import { MARKER_COOKIE, SESSION_COOKIE, STATE_COOKIE } from '@/lib/adminSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Ends the session. POST only: a GET would let any page log the owner out by
 * embedding an image, and would be prefetchable.
 */
export async function POST() {
  const response = NextResponse.json({ signedIn: false }, { headers: { 'cache-control': 'no-store' } });
  response.cookies.delete({ name: SESSION_COOKIE, path: '/' });
  response.cookies.delete({ name: STATE_COOKIE, path: '/api/auth' });
  // Dropped as well: signing out on purpose is not an expiry, and the login
  // page should not claim it was one.
  response.cookies.delete({ name: MARKER_COOKIE, path: '/' });
  return response;
}
