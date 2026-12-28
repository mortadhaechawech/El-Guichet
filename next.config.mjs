import createMDX from '@next/mdx';
import remarkPayments from './scripts/remark-payments.mjs';

/*
 * Security headers.
 *
 * These used to live only in `vercel.json`, which Cloudflare does not read. On
 * Workers the pages are rendered by the Worker, so `headers()` below is the
 * only thing that can set their headers — with one exception that matters:
 *
 *   "The worker doesn't run in front of static assets, so the `headers` option
 *    of `next.config.ts` doesn't apply to public files (`public`) and immutable
 *    build files (like `_next/static`)."
 *
 * So this file covers everything the Worker renders (pages, /admin, /api) and
 * `public/_headers` covers what the asset layer serves. Neither covers the
 * other, and both are needed.
 *
 * `vercel.json` is deliberately left untouched while production still runs on
 * Vercel: its values are identical to these, so a page served by Vercel gets
 * each header twice with the same value, which changes nothing. Delete the
 * `headers` block from `vercel.json` at cutover, not before.
 */
const PRODUCTION_SITE = !process.env.NEXT_PUBLIC_EG_SITE_URL?.trim();

const PERMISSIONS_POLICY =
  'accelerometer=(), ambient-light-sensor=(), autoplay=(), browsing-topics=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), interest-cohort=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()';

/** Shared by the public pages and /admin. */
const baseSecurity = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  // Only on the real domain. A throwaway *.workers.dev host is a subdomain of
  // a shared domain and has no business pinning HSTS, let alone asking to be
  // preloaded.
  ...(PRODUCTION_SITE
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
];

// Umami's script comes from cloud.umami.is and posts to gateway.umami.is.
const PUBLIC_CSP =
  "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' https://cloud.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://gateway.umami.is; manifest-src 'self'; media-src 'none'; worker-src 'self'; frame-src 'none'; upgrade-insecure-requests";

// /admin loads no third-party script, but it embeds the Umami dashboard in an
// iframe, and the product editor previews uploads from a blob: URL.
const ADMIN_CSP =
  "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; media-src 'none'; worker-src 'self'; frame-src https://cloud.umami.is; upgrade-insecure-requests";

const NOINDEX = { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' };

/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOT `output: 'export'`. The admin sign-in needs a server endpoint to hold
  // the GitHub App client secret, and a static export silently DROPS route
  // handlers: the build succeeds, no function is emitted, and /api 404s in
  // production. Every page here is still prerendered to HTML at build time
  // and served from Vercel's CDN, so the public site is as static and as fast
  // as it was; only /api/* runs on demand.
  trailingSlash: true,
  pageExtensions: ['ts', 'tsx', 'mdx'],
  images: {
    // Images are already sized and served from /public; optimising them on
    // demand would spend Vercel quota for no gain.
    unoptimized: true,
  },
  // The ZoneUI reference mirror lives in ./design-reference and must never be
  // compiled or published. It is outside ./src and not imported anywhere; this
  // keeps it out of the file-system watcher too.
  outputFileTracingExcludes: {
    '*': ['./design-reference/**'],
  },
  async headers() {
    // The public group must exclude /admin and /api, because Next applies every
    // rule whose source matches rather than stopping at the first. Without the
    // exclusion /admin would receive both policies, and a browser enforces the
    // intersection of two Content-Security-Policy headers: the public one ends
    // in `frame-src 'none'`, which would silently kill the Umami iframe on
    // /admin/stats.
    const publicPages = {
      source: '/:path((?!admin$|admin/|api/).*)',
      headers: [...baseSecurity, { key: 'Content-Security-Policy', value: PUBLIC_CSP }],
    };

    const adminHeaders = [
      ...baseSecurity,
      { key: 'Content-Security-Policy', value: ADMIN_CSP },
      NOINDEX,
      { key: 'Cache-Control', value: 'no-store, must-revalidate' },
    ];

    return [
      publicPages,
      { source: '/admin', headers: adminHeaders },
      { source: '/admin/:path*', headers: adminHeaders },
      {
        source: '/api/:path*',
        headers: [
          NOINDEX,
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      // A test deployment is noindex from top to bottom, whatever the path, so
      // that no throwaway host can end up in a search result. Paired with
      // `Disallow: /` in robots.ts. On production this rule does not exist.
      ...(PRODUCTION_SITE ? [] : [{ source: '/:path*', headers: [NOINDEX] }]),
    ];
  },
  async redirects() {
    // The payment guide used to be /guides/payer-en-dinars-d17-flouci, which
    // named two methods in the URL itself. Renaming it was the only way to keep
    // a hidden method out of a public address — and a 301 is the only way to
    // keep the link Google has already indexed.
    const from = 'payer-en-dinars-d17-flouci';
    const to = 'payer-en-dinars-en-tunisie';
    const guides = ['/guides', '/ar/guides', '/en/guides'].map((prefix) => ({
      source: `${prefix}/${from}`,
      destination: `${prefix}/${to}/`,
      permanent: true,
    }));

    /*
     * TV & IPTV is gone from the shop. These four pages were indexed, so they
     * get a 301 to the shop rather than a 404: a dead link loses whatever
     * ranking they had and tells a visitor nothing. The shop is the nearest
     * useful page, since no single product replaces them.
     */
    // The grouped "Abonnement IPTV 12 mois" page is gone: its 16 servers each
    // have their own page now. Its URL was indexed, so it points at the
    // category, where all 16 are listed.
    const tv = ['', '/ar', '/en'].map((prefix) => ({
      source: `${prefix}/boutique/iptv-12-mois`,
      destination: `${prefix}/boutique/categorie/tv-iptv/`,
      // 301 rather than `permanent: true`, which Next serves as 308.
      statusCode: 301,
    }));

    return [...guides, ...tv];
  },
  eslint: { ignoreDuringBuilds: false },
  productionBrowserSourceMaps: false,
};

export default createMDX({
  options: {
    // Strips the guide sections of payment methods that are switched off,
    // before they can reach the bundle. See scripts/remark-payments.mjs.
    remarkPlugins: [remarkPayments],
  },
})(nextConfig);
