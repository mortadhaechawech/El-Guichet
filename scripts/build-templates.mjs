/**
 * Builds src/data/message-templates.json from content/message-templates.json.
 *
 * Mirrors build-payments.mjs: /admin/messages edits the content file through
 * the GitHub contents API, this script validates it and sorts by `order`.
 *
 * These templates are the words a customer reads after paying, so a broken
 * file fails the build rather than reaching the admin: a build error is seen
 * by one person, a mangled message by a paying customer.
 *
 * The output is gitignored; content/message-templates.json is the source.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'content/message-templates.json');
const OUT = join(root, 'src/data/message-templates.json');
const LOCALES = ['fr', 'ar', 'en'];
/** Every variable the admin form can fill. An unknown one is a typo. */
const VARIABLES = new Set(['produit', 'formule', 'reference', 'fin', 'politique']);

const die = (m) => {
  console.error(`\n  content/message-templates.json : ${m}\n`);
  process.exit(1);
};

const raw = JSON.parse(readFileSync(SRC, 'utf8'));
if (!Array.isArray(raw.templates) || raw.templates.length === 0) die('aucun modèle.');

const seen = new Set();
for (const t of raw.templates) {
  if (!t.id || !/^[a-z0-9-]+$/.test(t.id)) die(`id manquant ou invalide : ${JSON.stringify(t.id)}`);
  if (seen.has(t.id)) die(`deux modèles portent l'id « ${t.id} ».`);
  seen.add(t.id);
  if (typeof t.order !== 'number') die(`« ${t.id} » : order doit être un nombre.`);
  for (const field of ['label', 'body']) {
    for (const loc of LOCALES) {
      const v = t[field]?.[loc];
      if (typeof v !== 'string' || !v.trim()) die(`« ${t.id} » : ${field}.${loc} est vide.`);
    }
  }
  for (const loc of LOCALES) {
    for (const m of t.body[loc].matchAll(/\{([a-z]+)\}/g)) {
      if (!VARIABLES.has(m[1])) die(`« ${t.id} » (${loc}) : variable inconnue {${m[1]}}.`);
    }
  }
}

raw.templates.sort((a, b) => a.order - b.order);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ templates: raw.templates }, null, 2) + '\n');
console.log(`  message-templates.json : ${raw.templates.length} modèles`);
