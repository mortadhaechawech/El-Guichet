import { ANALYTICS } from '@/config';

/**
 * The Umami tracker tag.
 *
 * Rendered straight into the static HTML rather than through `next/script`, so
 * it costs no extra JavaScript of its own. `defer` keeps it off the critical
 * path: it runs after the document is parsed and never blocks first paint.
 *
 * Nothing is emitted at all until a website ID is configured, so a site with
 * analytics turned off ships zero analytics bytes and needs no CSP exception.
 *
 * The /admin pages are plain static files that do not render this component, so
 * the owner's own editing never shows up in the numbers.
 */
export function Umami() {
  if (!ANALYTICS.enabled || !ANALYTICS.websiteId) return null;
  return <script defer src={ANALYTICS.scriptSrc} data-website-id={ANALYTICS.websiteId} />;
}
