/**
 * Guards the one thing about this catalogue that must never go wrong: the
 * supplier cost of each formula stays private.
 *
 * `purchaseCost` lives in content/products/*.json so the admin can show it.
 * The site is a static export, so anything that reaches src/data/products.json
 * reaches a visitor — the whole catalogue is in the page. This checks the two
 * places it could leak, the generated catalogue and the built export, and
 * fails the build rather than publishing what we pay.
 *
 * It also re-checks the margin on every formula that has a cost, because a
 * price edited by hand in the admin can quietly fall under it.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = [];
const NEEDLE = 'purchaseCost';

/* 1. the generated public catalogue ------------------------------------- */
const built = join(root, 'src', 'data', 'products.json');
if (!existsSync(built)) fail.push('src/data/products.json absent : lancez `npm run catalog`.');
else if (readFileSync(built, 'utf8').includes(NEEDLE)) {
  fail.push(`src/data/products.json contient « ${NEEDLE} » : le coût fournisseur partirait en ligne.`);
}

/* 2. every file of the export ------------------------------------------- *
 * The word itself is allowed to appear in the admin's own JavaScript: the
 * form has a "Coût d’achat" input and the serializer writes the key back, so
 * the identifier is compiled into those chunks. That is code, not data. What
 * must never appear is the key carrying a VALUE — `purchaseCost:70` — and it
 * must never appear in a page at all, because a static export inlines the
 * catalogue into the HTML it ships.
 */
const out = join(root, 'out');
let scanned = 0;
const WITH_VALUE = /purchaseCost["']?\s*[:=]\s*[0-9]/;
if (existsSync(out)) {
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.(html|json|js|txt|xml)$/.test(name)) continue;
      scanned += 1;
      const body = readFileSync(full, 'utf8');
      const rel = full.slice(root.length + 1);
      if (WITH_VALUE.test(body)) {
        fail.push(`${rel} : « ${NEEDLE} » y porte une valeur — un coût fournisseur est publié.`);
      } else if (/\.(html|xml|txt)$/.test(name) && body.includes(NEEDLE)) {
        fail.push(`${rel} : « ${NEEDLE} » apparaît dans une page livrée au visiteur.`);
      } else if (name.endsWith('.json') && body.includes(NEEDLE)) {
        fail.push(`${rel} : « ${NEEDLE} » apparaît dans un fichier de données publié.`);
      }
    }
  };
  walk(out);
}

/* 3. the margin actually held, formula by formula ------------------------ */
const dir = join(root, 'content', 'products');
let withCost = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const p = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  for (const plan of p.plans ?? []) {
    const cost = Number(plan.purchaseCost ?? 0);
    if (cost <= 0) continue;
    withCost += 1;
    const margin = Number(plan.priceTND ?? 0) - cost;
    if (margin < 5) {
      fail.push(
        `${file} — « ${plan.label?.fr} » : ${plan.priceTND} DT pour un coût de ${cost} DT, ` +
          `soit ${margin} DT de marge, sous le minimum de 5 DT.`,
      );
    }
  }
}

if (fail.length) {
  console.error('\nÉCHEC :\n' + fail.map((f) => `  - ${f}`).join('\n') + '\n');
  process.exit(1);
}
console.log(
  `OK — aucun coût publié : « ${NEEDLE} » est absent du catalogue public` +
    `${scanned ? ` et ne porte de valeur dans aucun des ${scanned} fichiers de out/` : ' (out/ non construit)'}, ` +
    `marge d'au moins 5 DT sur les ${withCost} formules qui portent un coût.`,
);
