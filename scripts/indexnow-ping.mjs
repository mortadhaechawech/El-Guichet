// Tells IndexNow what to crawl, once a production build is done.
//
// Runs as npm's `postbuild`, so it fires on every Vercel production build and
// nowhere else — previews and local builds exit straight away, because telling
// Bing to crawl elguichet.com from a preview would be a lie.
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
// Every page of the sitemap is submitted, TV & IPTV included, on the owner's
// instruction. The rule that keeps those pages out of SEO work is about not
// writing or interlinking them; handing their existing URLs to Bing is a
// different act, and he asked for it.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const HOST = 'elguichet.com';
const TIMEOUT_MS = 15_000;

function main() {
  if (process.env.VERCEL_ENV !== 'production') {
    console.log(`indexnow: build non-production (${process.env.VERCEL_ENV ?? 'local'}), aucune soumission`);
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
