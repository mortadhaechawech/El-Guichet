// Tells IndexNow what to crawl, once a production build is done.
//
// Runs as npm's `postbuild`, so it fires on a production build of elguichet.com
// and nowhere else — previews, test deployments and local builds exit straight
// away, because telling Bing to crawl elguichet.com from somewhere that is not
// elguichet.com would be a lie. See productionDeploy() for how that is decided
// on Vercel and on Cloudflare alike.
//
// It NEVER fails the build. Every path ends at exit code 0: a network outage,
// a rejected key or a missing sitemap are all logged and shrugged off. An
// unindexed page is a small problem; a deploy blocked by a ping is a big one.
//
// The URL list is read from the sitemap Next has just prerendered, not rebuilt
// from the catalogue. That file is literally what the site is about to serve,
// so the two can never drift apart, and /admin is absent from it by
// construction.
//
// Every page of the sitemap is submitted. What is NOT here is the other half
// of the job: a URL that has been withdrawn leaves the sitemap, so this script
// stops mentioning it and the engines are never told it is gone. The 57 TV &
// IPTV URLs that now answer 410 were submitted by hand, once, on 30 December
// 2026 — IndexNow accepts a removed URL, recrawls it, reads the 410 and drops
// it. Any future withdrawal needs the same one-off submission.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const HOST = 'elguichet.com';
const PRODUCTION_BRANCH = 'main';
const TIMEOUT_MS = 15_000;

/**
 * Whether this build is the real elguichet.com going live.
 *
 * Two independent conditions, and both must hold. The first is the one that
 * matters, because it cannot be got wrong by a misconfigured CI:
 *
 *  1. The build must be FOR elguichet.com. `NEXT_PUBLIC_EG_SITE_URL` is set
 *     only by a throwaway deployment, and it is what every canonical, sitemap
 *     entry and Open Graph tag in that build follows. A build whose own pages
 *     say they live on a *.workers.dev host has no business telling Bing to
 *     crawl elguichet.com — and the key file on that host would not validate
 *     anyway.
 *  2. The build must be a production CI run. Vercel says so with
 *     `VERCEL_ENV=production`; Cloudflare's Workers Builds has no production
 *     flag at all, only `WORKERS_CI_BRANCH`, so the production branch is named
 *     here. A local `npm run build` sets neither and submits nothing.
 *
 * `VERCEL_ENV` on its own used to be the whole test, which meant that off
 * Vercel the guard was always false: the script would exit 0 and submit
 * nothing, quietly, forever.
 */
function productionDeploy() {
  if (process.env.NEXT_PUBLIC_EG_SITE_URL?.trim()) {
    return { ok: false, why: `build de test (${process.env.NEXT_PUBLIC_EG_SITE_URL.trim()})` };
  }
  if (process.env.VERCEL_ENV === 'production') return { ok: true, why: 'Vercel production' };
  if (process.env.WORKERS_CI === '1') {
    const branch = process.env.WORKERS_CI_BRANCH ?? '';
    return branch === PRODUCTION_BRANCH
      ? { ok: true, why: `Workers Builds, branche ${branch}` }
      : { ok: false, why: `Workers Builds, branche ${branch || 'inconnue'}` };
  }
  return { ok: false, why: `build local ou CI inconnue (VERCEL_ENV=${process.env.VERCEL_ENV ?? 'absent'})` };
}

function main() {
  const deploy = productionDeploy();
  if (!deploy.ok) {
    console.log(`indexnow: ${deploy.why}, aucune soumission`);
    return;
  }

  const keyFile = join(root, 'content', 'indexnow-key.txt');
  if (!existsSync(keyFile)) {
    console.log('indexnow: pas de clé, aucune soumission');
    return;
  }
  const key = readFileSync(keyFile, 'utf8').trim();

  const sitemap = join(root, '.next', 'server', 'app', 'sitemap.xml.body');
  if (!existsSync(sitemap)) {
    console.log('indexnow: sitemap prérendu introuvable, aucune soumission');
    return;
  }

  const all = [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  // The sitemap already leaves /admin out; this is a seatbelt, not a filter.
  const urls = all.filter((url) => !new URL(url).pathname.includes('/admin'));

  if (!urls.length) {
    console.log('indexnow: aucune URL à soumettre');
    return;
  }

  const body = JSON.stringify({
    host: HOST,
    key,
    keyLocation: `https://${HOST}/${key}.txt`,
    urlList: urls,
  });

  console.log(`indexnow: ${urls.length} URL soumises sur ${all.length} (${all.length - urls.length} écartées)`);

  // INDEXNOW_DRY_RUN prints what would be sent and sends nothing. The key file
  // has to be live before the first real call, so this is how the payload gets
  // checked before the branch is merged.
  if (process.env.INDEXNOW_DRY_RUN) {
    console.log(`indexnow: essai à blanc, rien n'est envoyé à ${ENDPOINT}`);
    console.log(`  host         ${HOST}`);
    console.log(`  keyLocation  https://${HOST}/${key}.txt`);
    console.log(`  urlList      ${urls.length} URL, par exemple :`);
    for (const u of urls.slice(0, 3)) console.log(`               ${u}`);
    console.log(`  écartées     ${all.filter((u) => !urls.includes(u)).length}`);
    return;
  }

  // Fire and report. The await is inside main()'s promise chain, and every
  // rejection is caught below, so the process still ends at 0.
  return fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
    .then(async (res) => {
      const text = (await res.text()).trim();
      // 200 accepted, 202 accepted with the key still to be validated.
      const verdict = res.status === 200 || res.status === 202 ? 'accepté' : 'refusé';
      console.log(`indexnow: réponse ${res.status} ${res.statusText} — ${verdict}${text ? ` — ${text.slice(0, 300)}` : ''}`);
    })
    .catch((err) => {
      console.log(`indexnow: soumission échouée, ignorée — ${err?.message ?? err}`);
    });
}

Promise.resolve()
  .then(main)
  .catch((err) => {
    console.log(`indexnow: erreur ignorée — ${err?.message ?? err}`);
  })
  .finally(() => {
    // Belt and braces: whatever happened above, the build is not held hostage.
    process.exitCode = 0;
  });
