/**
 * Writes src/data/lastmod.json: when each page's content last really changed.
 *
 * The sitemap used to carry <lastmod> on 27 of its 237 URLs — the legal pages
 * and the guides, the only two places that held a date. Everything else went
 * out bare, so Google had nothing to tell a fiche edited yesterday from one
 * untouched since launch.
 *
 * The dates come from git: the last commit that touched the file behind each
 * page. That is the one source here that is true without anyone maintaining
 * it, and it stays true when the owner saves from /admin, because saving
 * commits the file. The tempting alternative — stamping the build date — is
 * a lie on every page that did not change, and Google drops a lastmod it
 * finds unreliable, taking the honest ones down with it.
 *
 * When git cannot answer (a shallow clone, a build from a tarball), the entry
 * is left out and the sitemap omits lastmod for that page, exactly as before.
 * A missing date costs little; a wrong one costs trust.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The committer date of the last commit touching `file`, as YYYY-MM-DD. */
function gitDate(file) {
  if (!existsSync(join(root, file))) return null;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

const newest = (dates) => dates.filter(Boolean).sort().at(-1) ?? null;

const products = JSON.parse(readFileSync(join(root, 'src', 'data', 'products.json'), 'utf8'));
const categories = JSON.parse(readFileSync(join(root, 'src', 'data', 'categories.json'), 'utf8'));

/**
 * TV & IPTV is left out on the owner's instruction: those pages are to stay
 * exactly as they are, and a lastmod is a crawl signal like any other.
 * They keep going out bare, as every page did before this script.
 */
const EXCLUDED_CATEGORY = 'tv-iptv';
const excluded = new Set(
  categories.filter((c) => c.slug === EXCLUDED_CATEGORY).map((c) => c.id),
);

const out = {};
const productDates = [];

for (const p of products) {
  if (excluded.has(p.category)) continue;
  const date = gitDate(`content/products/${p.slug}.json`);
  if (!date) continue;
  out[`product:${p.slug}`] = date;
  productDates.push(date);
}

for (const c of categories) {
  if (c.slug === EXCLUDED_CATEGORY) continue;
  // A category page is a list of its products: it changes when they do.
  const date = newest(
    products.filter((p) => p.category === c.id).map((p) => out[`product:${p.slug}`]),
  );
  if (date) out[`category:${c.slug}`] = date;
}

// The home page leads on featured products and the shop lists them all, so
// the newest fiche is genuinely the last time either page changed.
const catalogue = newest(productDates);
for (const key of ['home', 'shop', 'promos']) if (catalogue) out[key] = catalogue;

for (const [key, file] of [
  ['howItWorks', 'src/data/howItWorks.ts'],
  ['payment', 'content/payment-methods.json'],
  ['faq', 'src/data/faq.ts'],
  ['contact', 'content/contact.json'],
  ['guides', 'src/data/guides.ts'],
]) {
  const date = gitDate(file);
  if (date) out[key] = date;
}

writeFileSync(join(root, 'src', 'data', 'lastmod.json'), `${JSON.stringify(out, null, 2)}\n`);
const total = Object.keys(out).length;
console.log(
  total
    ? `lastmod: ${total} dates (${productDates.length} fiches, ${catalogue ?? '—'} la plus récente)`
    : 'lastmod: git muet, le sitemap reste sans dates (sans conséquence)',
);
