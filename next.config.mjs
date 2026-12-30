import createMDX from '@next/mdx';
import remarkPayments from './scripts/remark-payments.mjs';
import { REDIRECTS } from './config/redirects.mjs';

/**
 * Set EG_STATIC_EXPORT=1 to build the Cloudflare target: a pure static export,
 * with no route handler and no middleware, served by Cloudflare's asset layer
 * without starting a Worker. Unset, the build is the Vercel one and nothing
 * changes. One branch, two targets.
 *
 * The API routes are named `route.srv.ts`, so they are only routes when
 * 'srv.ts' is in pageExtensions. A static export errors on a route handler
 * that declares `dynamic = "force-dynamic"`, and all five do; this makes them
 * invisible to that build instead of deleting them.
 */
const STATIC_EXPORT = process.env.EG_STATIC_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(STATIC_EXPORT ? { output: 'export' } : {}),
  // NOT `output: 'export'`. The admin sign-in needs a server endpoint to hold
  // the GitHub App client secret, and a static export silently DROPS route
  // handlers: the build succeeds, no function is emitted, and /api 404s in
  // production. Every page here is still prerendered to HTML at build time
  // and served from Vercel's CDN, so the public site is as static and as fast
  // as it was; only /api/* runs on demand.
  trailingSlash: true,
  pageExtensions: ['ts', 'tsx', 'mdx'],

  // Cloudflare's static-asset layer answers requests for files whose path holds
  // a parenthesis with a 307 whose Location is the requested URL, byte for byte.
  // A browser follows that forever and the page never hydrates. Route groups put
  // those parentheses in chunk paths: app/(fr)/layout-<hash>.js. Naming the
  // chunks after their own hash removes the characters rather than hoping the
  // asset layer learns to serve them. Only for the Cloudflare target, so the
  // Vercel bundle keeps its readable names.
  ...(STATIC_EXPORT
    ? {
        webpack: (config, { isServer, dev }) => {
          if (!isServer && !dev) {
            config.output.filename = 'static/chunks/[chunkhash].js';
            config.output.chunkFilename = 'static/chunks/[chunkhash].js';
          }
          return config;
        },
      }
    : {}),
  images: {
    // Images are already sized and served from /public; optimising them on
    // demand would spend Vercel quota for no gain.
    unoptimized: true,
  },

  /*
   * Tree-shake the component libraries at the import graph rather than
   * relying on each file's deep import. The source already imports deeply
   * (`@mui/material/Stack`, never the barrel), so this is belt and braces:
   * it still helps for those packages' own internal barrels, which the app
   * does not control.
   */
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/system', '@mui/icons-material'],
  },
  // The ZoneUI reference mirror lives in ./design-reference and must never be
  // compiled or published. It is outside ./src and not imported anywhere; this
  // keeps it out of the file-system watcher too.
  outputFileTracingExcludes: {
    '*': ['./design-reference/**'],
  },
  async redirects() {
    // The list lives in config/redirects.mjs, which scripts/build-redirects.mjs
    // also reads to write public/_redirects for Cloudflare. A static export
    // drops this function entirely, which is why the file has to exist.
    // 301 rather than `permanent: true`, which Next serves as 308.
    return REDIRECTS.map(({ from, to }) => ({ source: from, destination: to, statusCode: 301 }));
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
