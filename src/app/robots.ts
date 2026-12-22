import type { MetadataRoute } from 'next';
import { SITE } from '@/config';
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
