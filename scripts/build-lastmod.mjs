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
 * The dates are computed where the full history is — a developer machine or
 * this session — and the result is committed. A build on a shallow clone, as
 * Vercel's is, keeps the committed file rather than recomputing: see
 * `gitCanAnswer` below for why that matters.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'src', 'data', 'lastmod.json');

/**
 * Whether git here can see far enough back to answer honestly.
 *
 * Vercel builds from a shallow clone. `git log -1 -- <file>` then reports the
 * only commit it holds — the one being built — so every page comes back dated
 * today. The first deploy of this script did exactly that: 156 URL stamped
 * with the build date, which is the lie the whole file exists to avoid.
 *
 * So the dates are computed here, where the full history is, and committed in
 * src/data/lastmod.json. A build that cannot see the history leaves that file
 * alone rather than overwriting good dates with today's.
 */
function gitCanAnswer() {
  try {
    const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return shallow === 'false';
  } catch {
    return false;
  }
}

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

if (!gitCanAnswer()) {
  const kept = existsSync(outFile) ? Object.keys(JSON.parse(readFileSync(outFile, 'utf8'))).length : 0;
  console.log(`lastmod: historique git incomplet, les ${kept} dates commitées sont gardées telles quelles`);
  process.exit(0);
}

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

writeFileSync(outFile, `${JSON.stringify(out, null, 2)}\n`);
const total = Object.keys(out).length;
console.log(
  total
    ? `lastmod: ${total} dates (${productDates.length} fiches, ${catalogue ?? '—'} la plus récente)`
    : 'lastmod: git muet, le sitemap reste sans dates (sans conséquence)',
);
