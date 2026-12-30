/**
 * The site's permanent redirects, in one place.
 *
 * Two targets read this list and neither may drift from the other:
 * next.config.mjs feeds it to Next for the Vercel deployment, and
 * scripts/build-redirects.mjs writes it out as public/_redirects for
 * Cloudflare, where a static export has no next.config redirects at all.
 *
 * Each entry is `{ from, to }` and is always a 301. Both sides are written
 * exactly as they must appear in the URL, trailing slash included on the
 * destination, so nothing has to guess.
 */

/**
 * The payment guide used to be /guides/payer-en-dinars-d17-flouci, which named
 * two methods in the URL itself. Renaming it was the only way to keep a hidden
 * method out of a public address — and a 301 is the only way to keep the link
 * Google has already indexed.
 */
const GUIDE_FROM = 'payer-en-dinars-d17-flouci';
const GUIDE_TO = 'payer-en-dinars-en-tunisie';

const guides = ['/guides', '/ar/guides', '/en/guides'].map((prefix) => ({
  from: `${prefix}/${GUIDE_FROM}`,
  to: `${prefix}/${GUIDE_TO}/`,
}));

/*
 * The grouped "Abonnement IPTV 12 mois" page used to redirect to the TV & IPTV
 * category. The whole category has been withdrawn from sale, so that target is
 * itself gone: the redirect is removed, and the old URL is answered 410 by the
 * worker like the rest of them. Sending a visitor looking for a TV server to a
 * shop that no longer sells one would be a bait and switch, and a crawler
 * reads a mass redirect of removed pages as a soft 404 anyway.
 */

export const REDIRECTS = [...guides];
