/**
 * Builds src/data/payment-methods.json from content/payment-methods.json.
 *
 * The admin at /admin/paiements edits the content file through the GitHub
 * contents API, exactly like a product. This script validates it and sorts the
 * methods by `order`, so nothing downstream has to.
 *
 * It deliberately fails the build rather than publish a broken payment page.
 * A storefront that takes orders but names no way to pay is worse than a build
 * error: the error is seen by one person, the broken page by every visitor.
 *
 * Disabled methods are KEPT in the output, so the admin can list and re-enable
 * them. src/lib/payments.ts is what filters them out for the public site.
 *
 * Run by `prebuild`, `predev`, `pretypecheck` and `prelint`. The output is
 * gitignored: content/payment-methods.json is the source of truth.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcFile = join(root, 'content', 'payment-methods.json');
const outFile = join(root, 'src', 'data', 'payment-methods.json');

/** The four methods elGuichet supports. Hiding one is allowed; losing one is not. */
const KNOWN_IDS = ['d17', 'flouci', 'bank', 'wafacash', 'izi', 'kashy'];
const LOCALES = ['fr', 'ar', 'en'];
const TEXT_FIELDS = ['label', 'short', 'summary', 'afterPayment'];
/*
 * `details` carries the account itself — a wallet number, a RIB, a
 * beneficiary. It is the one field allowed to be empty, because a method
 * that has not been set up yet must be storable without inventing one. The
 * admin refuses to ENABLE a method whose details are empty, which is where
 * the guarantee belongs: nothing empty can reach a customer.
 */
const OPTIONAL_TEXT_FIELDS = ['details'];

const fail = (msg) => {
  console.error(`\n  content/payment-methods.json : ${msg}\n`);
  process.exit(1);
};

let raw;
try {
  raw = JSON.parse(readFileSync(srcFile, 'utf8'));
} catch (err) {
  fail(`illisible — ${err.message}`);
}

const methods = raw.methods;
if (!Array.isArray(methods)) fail('la clé "methods" doit être un tableau.');

const ids = methods.map((m) => m?.id);
for (const id of KNOWN_IDS) {
  if (!ids.includes(id)) fail(`la méthode "${id}" a disparu. On masque (enabled: false), on ne supprime pas.`);
}
const unknown = ids.filter((id) => !KNOWN_IDS.includes(id));
if (unknown.length) fail(`identifiant inconnu : ${unknown.join(', ')}.`);
if (new Set(ids).size !== ids.length) fail('deux méthodes portent le même identifiant.');

for (const m of methods) {
  if (typeof m.enabled !== 'boolean') fail(`${m.id} : "enabled" doit valoir true ou false.`);
  if (!Number.isFinite(m.order)) fail(`${m.id} : "order" doit être un nombre.`);
  for (const field of TEXT_FIELDS) {
    for (const loc of LOCALES) {
      const value = m[field]?.[loc];
      if (typeof value !== 'string' || !value.trim()) fail(`${m.id} : ${field}.${loc} est vide.`);
    }
  }
}

if (!methods.some((m) => m.enabled)) {
  fail('aucune méthode active. Le site doit toujours proposer au moins une façon de payer.');
}

const sorted = [...methods].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(sorted, null, 2)}\n`);

const on = sorted.filter((m) => m.enabled).map((m) => m.short.fr);
console.log(`  paiements : ${sorted.length} méthodes, ${on.length} active(s) — ${on.join(', ')}`);
