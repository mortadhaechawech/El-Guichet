import createMDX from '@next/mdx';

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
  eslint: { ignoreDuringBuilds: false },
  productionBrowserSourceMaps: false,
};

export default createMDX({})(nextConfig);
