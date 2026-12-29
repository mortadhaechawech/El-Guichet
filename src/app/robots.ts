import type { MetadataRoute } from 'next';
import { IS_PRODUCTION_SITE, SITE } from '@/config';
import { absolute } from '@/lib/seo';

/**
 * robots.txt, generated so the sitemap line can never drift from SITE_URL.
 *
 * It lived in public/ as a hand-written file and named a domain that does not
 * exist. A wrong Sitemap line is not a small mistake: it is the only part of
 * robots.txt that carries an absolute URL, so it is the one line that breaks
 * silently when the site moves.
 *
 * This file sits at the app root rather than inside a route group — a metadata
 * route inside `(fr)` is never compiled.
 */
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  // A throwaway test host asks every crawler to stay out of all of it. The
  // X-Robots-Tag: noindex header is what actually keeps it out of an index;
  // this line only saves the crawl. Since the move to Cloudflare that header
  // comes from out/_headers, written by scripts/build-headers.mjs off the same
  // NEXT_PUBLIC_EG_SITE_URL that sets IS_PRODUCTION_SITE here, not from
  // next.config.mjs, which the asset layer never reads. Both are deliberate:
  // robots.txt alone never prevents indexing, and a noindex header alone is
  // only seen once a page has been fetched.
  if (!IS_PRODUCTION_SITE) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
      host: SITE.domain,
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /design is the design-system reference, not a page for visitors.
        // /admin is the owner's editing area, also sent with X-Robots-Tag:
        // noindex — robots.txt only asks politely and keeps nothing out of an
        // index on its own.
        //
        // /uploads is deliberately NOT disallowed: product photos uploaded
        // from the admin are shown on public pages, and blocking them would
        // keep them out of Google Images and weaken the product pages.
        disallow: ['/design/', '/admin/', '/api/'],
      },
    ],
    sitemap: absolute('/sitemap.xml'),
    host: SITE.domain,
  };
}
