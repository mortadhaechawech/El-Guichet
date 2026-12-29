// Refuses to build a non-production branch as if it were production.
//
// Runs first in `npm run cf:build`, which is the command Cloudflare Workers
// Builds is configured to call.
//
// The hazard it closes: Workers Builds has no "this is production" flag of its
// own, only a branch name, and NEXT_PUBLIC_EG_SITE_URL is set by hand in the
// build variables. Forget it on a test deployment and the build is a perfectly
// valid *production* build — every canonical, hreflang, sitemap entry and
// Open Graph tag naming elguichet.com — served from a throwaway *.workers.dev
// address with nothing telling Google to stay away. Nothing would look broken;
// the damage would be to the real site's indexing, found weeks later.
//
// A build that fails loudly is cheap. So on any branch but the production one,
// the override is required rather than merely recommended.
//
// Deliberately NOT wired into `npm run build`: Vercel preview deployments use
// that command and are expected to run without the override.
const branch = process.env.WORKERS_CI_BRANCH ?? '';
const override = process.env.NEXT_PUBLIC_EG_SITE_URL?.trim();
const PRODUCTION_BRANCH = 'main';

if (process.env.WORKERS_CI === '1' && branch !== PRODUCTION_BRANCH && !override) {
  console.error(
    [
      '',
      `✘ Branche « ${branch || 'inconnue' } » construite sans NEXT_PUBLIC_EG_SITE_URL.`,
      '',
      "  Ce build nommerait elguichet.com dans tous ses canonicals, son sitemap et",
      '  ses balises Open Graph, puis serait servi depuis une adresse de test, sans',
      '  noindex. Google indexerait la mauvaise adresse et pourrait déclasser le vrai',
      '  site.',
      '',
      '  Dans Cloudflare → Workers → ce Worker → Settings → Build, ajoutez la variable',
      '  de build NEXT_PUBLIC_EG_SITE_URL avec l’adresse de test, par exemple :',
      '',
      '    NEXT_PUBLIC_EG_SITE_URL = https://elguichet-test.elguichet-store.workers.dev',
      '',
      `  Ou construisez la branche ${PRODUCTION_BRANCH}, qui est la production.`,
      '',
    ].join('\n'),
  );
  process.exit(1);
}

if (override) console.log(`cible : déploiement de test ${override} (noindex, IndexNow muet)`);
else if (process.env.WORKERS_CI === '1') console.log(`cible : production, branche ${branch}`);
