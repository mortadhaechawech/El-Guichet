/**
 * Builds src/data/products.json from the per-product files in content/products.
 *
 * The CMS at /admin edits one JSON file per product, which keeps every save to
 * a single product and gives each commit a meaningful message. The app needs a
 * single static import instead, because the catalogue is read from client
 * components where `fs` is not available — so this script flattens the folder
 * into one array at build time.
 *
 * Products are sorted by `order`, then by name. Hidden products are kept in the
 * file (so the admin can still see them) and filtered out in src/lib/catalog.ts.
 *
 * Run by `prebuild`, `predev`, `pretypecheck` and `prelint`, so the generated
 * file always exists before anything reads it. It is gitignored: content/products
 * is the source of truth.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Availability. An unknown or missing value is read as available. */
const STOCK = ['in', 'out', 'on-request'];

/*
 * A guarantee is a promise the shop has to keep, so it reaches the site only
 * when it is a real duration: a known unit and a whole number of at least 1.
 * Anything else is dropped rather than published as "0 mois".
 */
const WARRANTY_UNITS = ['day', 'month'];
function warrantyOf(raw) {
  const w = raw.warranty;
  if (!w || !WARRANTY_UNITS.includes(w.unit)) return {};
  const value = Number(w.value);
  if (!Number.isInteger(value) || value < 1) return {};
  return { warranty: { value, unit: w.unit } };
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'content', 'products');
const outFile = join(root, 'src', 'data', 'products.json');

const ACTIVATIONS = ['own-account', 'gift-card-code', 'credentials', 'download-panel'];
function assertActivation(value, where) {
  // Unchecked before, which let an IPTV page say "gift card code" while its
  // own description promised login details.
  if (!ACTIVATIONS.includes(value)) {
    throw new Error(`${where}: activationMethod "${value}" inconnu (attendu : ${ACTIVATIONS.join(', ')})`);
  }
  return value;
}
const REQUIRED = ['slug', 'name', 'category', 'description', 'plans', 'deliveryTime', 'activationMethod'];

const files = readdirSync(srcDir).filter((f) => f.endsWith('.json')).sort();
const seen = new Set();
const products = [];

for (const file of files) {
  const raw = JSON.parse(readFileSync(join(srcDir, file), 'utf8'));
  const where = `content/products/${file}`;

  for (const key of REQUIRED) {
    if (raw[key] === undefined || raw[key] === null || raw[key] === '') {
      throw new Error(`${where}: missing required field "${key}"`);
    }
  }
  if (!Array.isArray(raw.plans) || raw.plans.length === 0) {
    throw new Error(`${where}: "plans" must have at least one entry`);
  }
  // `name` used to be a plain string. A file still holding one would silently
  // render "[object Object]" everywhere, so say so instead.
  for (const field of ['name', 'description', 'deliveryTime']) {
    const value = raw[field];
    if (typeof value !== 'object' || ['fr', 'ar', 'en'].some((l) => !String(value[l] ?? '').trim())) {
      throw new Error(`${where}: "${field}" needs a non-empty fr, ar and en.`);
    }
  }
  if (seen.has(raw.slug)) throw new Error(`${where}: duplicate slug "${raw.slug}"`);
  seen.add(raw.slug);

  products.push({
    id: raw.slug,
    slug: raw.slug,
    name: raw.name,
    category: raw.category,
    description: raw.description,
    plans: raw.plans.map((p) => {
      // Rebuilt field by field, never spread from the source file. That is what
      // keeps `purchaseCost` — what each formula costs us at the supplier —
      // out of the public bundle: it is simply not on this list, so no page, no
      // chunk and no search engine can carry it. Leave it that way. The admin
      // reads it from content/products/*.json through the authenticated GitHub
      // API, and `npm run test:prix` fails if it ever reaches the export.
      const plan = {
        label: p.label,
        durationMonths: Number(p.durationMonths ?? 0),
        priceTND: Number(p.priceTND ?? 0),
      };
      // Only carry an old price when it is a real strike-through, so the UI
      // never shows a 0% discount.
      if (p.oldPriceTND != null && Number(p.oldPriceTND) > plan.priceTND) {
        plan.oldPriceTND = Number(p.oldPriceTND);
      }
      return plan;
    }),
    deliveryTime: raw.deliveryTime,
    activationMethod: assertActivation(raw.activationMethod, where),
    stock: STOCK.includes(raw.stock) ? raw.stock : 'in',
    badge: raw.badge || null,
    region: (raw.region || '').trim() || null,
    featured: raw.featured === true,
    hidden: raw.hidden === true,
    icon: raw.icon || 'sparkles',
    accentColor: raw.accentColor || '#FA541C',
    order: Number(raw.order ?? 999),
    ...(raw.image ? { image: raw.image } : {}),
    ...warrantyOf(raw),
    // A product is "price not published yet" whenever no plan carries a price,
    // so the flag follows the data instead of having to be maintained by hand.
    priceTodo: raw.plans.every((p) => !Number(p.priceTND)),
    // A quote is an answer, not a blank: this product stays in the shop.
    quoteOnly: raw.quoteOnly === true,
  });
}

/*
 * Hidden products are dropped here, not filtered later.
 *
 * This file is imported into the browser bundle, so anything left in it is
 * readable by anyone who opens the page source — name, description, every
 * formula and every price. Filtering at render time hides a product from the
 * screen while still shipping it, which is not the same thing as hiding it.
 *
 * The admin is unaffected: signed in, it reads the live files straight from
 * GitHub through listProducts(), which sees hidden products and everything
 * else. `npm run test:masque` fails if one ever reaches the export.
 */
const visible = products.filter((p) => !p.hidden);

visible.sort((a, b) => a.order - b.order || a.name.fr.localeCompare(b.name.fr, 'fr'));

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(visible, null, 2) + '\n', 'utf8');

const masques = products.length - visible.length;
console.log(
  `catalogue: ${visible.length} produits publiés` +
    `${masques ? `, ${masques} masqué${masques > 1 ? 's' : ''} laissé${masques > 1 ? 's' : ''} hors du bundle` : ''}` +
    ' -> src/data/products.json',
);
