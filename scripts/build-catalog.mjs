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

const REQUIRED = ['slug', 'name', 'category', 'description', 'plans', 'deliveryTime', 'activationMethod'];

// Written by scripts/build-brands.mjs. Absent on a fresh clone until that has
// run, which is why `npm run brands` comes first in the npm scripts.
const brands = JSON.parse(readFileSync(join(root, 'src', 'data', 'brands.json'), 'utf8'));

/**
 * Fails the build when a product asks for a logo nobody vendored.
 *
 * Failing loudly matters: a brand is only vendored once its owner's rules have
 * been checked (see BRAND-LOGOS.md), so a product quietly asking for one that
 * does not exist is a question about permission, not a typo to paper over.
 */
function assertBrand(slug, where) {
  if (!brands[slug]) {
    throw new Error(
      `${where}: "brandLogo": true, but no logo is vendored for "${slug}". ` +
        'Add it to MAP in scripts/build-brands.mjs only if the brand allows it.',
    );
  }
  return true;
}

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
    activationMethod: raw.activationMethod,
    stock: STOCK.includes(raw.stock) ? raw.stock : 'in',
    badge: raw.badge || null,
    featured: raw.featured === true,
    hidden: raw.hidden === true,
    icon: raw.icon || 'sparkles',
    accentColor: raw.accentColor || '#FA541C',
    order: Number(raw.order ?? 999),
    ...(raw.image ? { image: raw.image } : {}),
    ...warrantyOf(raw),
    // Checked here, resolved at render time by brandFor() in src/lib/catalog.ts,
    // so the admin — which reads these files straight from GitHub — resolves it
    // the same way the site does.
    ...(raw.brandLogo ? { brandLogo: assertBrand(raw.slug, where) } : {}),
    // A product is "price not published yet" whenever no plan carries a price,
    // so the flag follows the data instead of having to be maintained by hand.
    priceTodo: raw.plans.every((p) => !Number(p.priceTND)),
  });
}

products.sort((a, b) => a.order - b.order || a.name.fr.localeCompare(b.name.fr, 'fr'));

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(products, null, 2) + '\n', 'utf8');

const visible = products.filter((p) => !p.hidden).length;
console.log(`catalogue: ${products.length} products (${visible} visible) -> src/data/products.json`);
