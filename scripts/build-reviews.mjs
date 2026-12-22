/**
 * Turns content/reviews.json into src/data/reviews.json.
 *
 * Validates rather than trusts, because this is the one file where a mistake
 * would put words in a customer's mouth. An empty list is the normal state and
 * is not an error: the home page then shows no reviews section at all.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(readFileSync(join(root, 'content', 'reviews.json'), 'utf8'));
const outFile = join(root, 'src', 'data', 'reviews.json');

if (!Array.isArray(raw.reviews)) throw new Error('content/reviews.json: "reviews" must be an array.');

const LANGS = ['fr', 'ar', 'en'];
const seen = new Set();

const reviews = raw.reviews.map((r, i) => {
  const where = `content/reviews.json: review ${i + 1}`;
  for (const field of ['id', 'author', 'text', 'date']) {
    if (!String(r[field] ?? '').trim()) throw new Error(`${where}: "${field}" is required.`);
  }
  if (seen.has(r.id)) throw new Error(`${where}: duplicate id "${r.id}".`);
  seen.add(r.id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) throw new Error(`${where}: "date" must be YYYY-MM-DD.`);
  if (!LANGS.includes(r.lang ?? 'fr')) throw new Error(`${where}: "lang" must be fr, ar or en.`);
  // A link to a screenshot, not an uploaded file: http(s) or a site-relative path.
  const shot = String(r.screenshot ?? '').trim();
  if (shot && !/^(https:\/\/|\/)/.test(shot)) {
    throw new Error(`${where}: "screenshot" must start with https:// or /.`);
  }
  return {
    id: String(r.id).trim(),
    author: String(r.author).trim(),
    productSlug: String(r.productSlug ?? '').trim(),
    text: String(r.text).trim(),
    lang: r.lang ?? 'fr',
    date: r.date,
    screenshot: shot,
    hidden: Boolean(r.hidden),
  };
});

// Newest first, which is how the section reads.
reviews.sort((a, b) => b.date.localeCompare(a.date));

const externalUrl = String(raw.externalUrl ?? '').trim();
if (externalUrl && !externalUrl.startsWith('https://')) {
  throw new Error('content/reviews.json: "externalUrl" must start with https://.');
}

const out = { externalUrl, externalLabel: String(raw.externalLabel ?? '').trim(), reviews };
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(out, null, 2)}\n`);

const visible = reviews.filter((r) => !r.hidden).length;
console.log(
  `  avis : ${visible} visible(s) sur ${reviews.length}` +
    (visible ? '' : ' — la section reste invisible sur le site'),
);
