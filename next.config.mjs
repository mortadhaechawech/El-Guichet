import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static site: `next build` emits ./out, which is what Netlify publishes.
  output: 'export',
  trailingSlash: true,
  pageExtensions: ['ts', 'tsx', 'mdx'],
  images: {
    // No image optimisation server exists in a static export.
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
