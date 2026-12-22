/**
 * Turns content/contact.json into src/data/contact.json.
 *
 * Thin on purpose: there is one field today. It exists so the owner can edit
 * the opening hours from /admin/contact without a code change, the same way
 * the products and the payment methods work, and so an empty value stays
 * empty — the site hides the hours rather than inventing any.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'content', 'contact.json');
const outFile = join(root, 'src', 'data', 'contact.json');

const raw = JSON.parse(readFileSync(source, 'utf8'));
const LOCALES = ['fr', 'ar', 'en'];

if (typeof raw.hours !== 'object' || raw.hours === null) {
  throw new Error('content/contact.json: "hours" must be an object with fr, ar and en.');
}
for (const locale of LOCALES) {
  if (typeof (raw.hours[locale] ?? '') !== 'string') {
    throw new Error(`content/contact.json: hours.${locale} must be a string (empty hides it).`);
  }
}

const out = { hours: Object.fromEntries(LOCALES.map((l) => [l, String(raw.hours[l] ?? '').trim()])) };

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(out, null, 2)}\n`);

const filled = LOCALES.filter((l) => out.hours[l]);
console.log(`  contact : horaires ${filled.length ? `renseignés (${filled.join(', ')})` : 'vides — masqués sur le site'}`);
