/**
 * A hidden product must be absent, not merely invisible.
 *
 * The site is a static export: the whole catalogue travels to the browser
 * inside the page and its chunks. Hiding a product with a filter at render
 * time would still ship its name, its description and every one of its prices
 * to anyone who opens the page source. So this checks absence, everywhere a
 * product could show up, and that its own URL is gone.
 *
 * It runs against content/products (the truth) and out/ (what we publish), so
 * it needs `npm run cf:build` first to check the export. Without out/ it still
 * checks the generated catalogue.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = [];

/* Who is hidden, according to the source files. */
const dir = join(root, 'content', 'products');
const hidden = [];
const visible = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const p = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  // A missing `hidden` means visible: that is the rule, and it is what keeps
  // every product written before this field existed on the site.
  (p.hidden === true ? hidden : visible).push(p.slug);
}

/* 1. the generated catalogue ---------------------------------------------- */
const catalogue = JSON.parse(readFileSync(join(root, 'src', 'data', 'products.json'), 'utf8'));
const published = new Set((Array.isArray(catalogue) ? catalogue : catalogue.products).map((p) => p.slug));
for (const slug of hidden) {
  if (published.has(slug)) fail.push(`src/data/products.json contient « ${slug} », qui est masqué.`);
}
for (const slug of visible) {
  if (!published.has(slug)) fail.push(`« ${slug} » est visible mais absent du catalogue publié.`);
}

/* 2. the export ------------------------------------------------------------ */
const out = join(root, 'out');
let files = 0;
/*
 * Links to a hidden product, kept apart from the failures on purpose.
 *
 * Eleven products are linked from the guides. Hiding one leaves those links
 * pointing at a 404 — worth knowing, not worth refusing to build over: the
 * owner hides a product from /admin and the site has to keep deploying.
 */
const links = [];
if (existsSync(out)) {
  for (const slug of hidden) {
    // Its own URL: no page means the worker serves the 404.
    if (existsSync(join(out, 'boutique', slug, 'index.html'))) {
      fail.push(`out/boutique/${slug}/ existe : l'URL directe d'un produit masqué répond au lieu de faire 404.`);
    }
    for (const locale of ['en', 'ar']) {
      if (existsSync(join(out, locale, 'boutique', slug, 'index.html'))) {
        fail.push(`out/${locale}/boutique/${slug}/ existe : l'URL directe répond en ${locale}.`);
      }
    }
  }

  /*
   * Its pictures.
   *
   * The walk below only opens html, json, js, xml and txt, so an image is
   * never looked at. That is how `art/chatgpt-go.webp` stayed online for two
   * days after the brand lockups were taken off the site: the product was
   * hidden, so nothing regenerated its artwork, and nothing noticed that the
   * old file was still being served at its own URL.
   */
  for (const slug of hidden) {
    for (const rel of [
      join('art', `${slug}.webp`),
      join('art', `${slug}-400.webp`),
      join('og', `produit-${slug}.png`),
    ]) {
      if (existsSync(join(out, rel))) {
        fail.push(`out/${rel.split(sep).join('/')} existe : l'image d'un produit masqué est servie.`);
      }
    }
  }

  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.(html|json|js|xml|txt)$/.test(name)) continue;
      files += 1;
      const body = readFileSync(full, 'utf8');
      for (const slug of hidden) {
        // The product's own URL, not the bare slug. A guide called
        // "payer-spotify-premium-en-tunisie" contains the string "spotify-premium"
        // while being a different page entirely, and failing on that would be
        // noise that teaches everyone to ignore this test.
        if (new RegExp(`/boutique/${slug}/`).test(body)) {
          links.push(`${full.slice(root.length + 1)} renvoie vers /boutique/${slug}/, qui est masqué.`);
        }
        if (name.endsWith('.json') && new RegExp(`"slug"\\s*:\\s*"${slug}"`).test(body)) {
          fail.push(`${full.slice(root.length + 1)} contient la fiche de « ${slug} », qui est masqué.`);
        }
      }
    }
  };
  walk(out);
}

if (links.length) {
  console.warn(
    '\nAttention — des pages renvoient vers un produit masqué, ces liens finissent sur la 404 :\n' +
      [...new Set(links)].map((l) => `  · ${l}`).join('\n') +
      '\n  Retirez le lien dans le guide concerné, ou republiez le produit.\n',
  );
}

if (fail.length) {
  console.error('\nÉCHEC :\n' + [...new Set(fail)].map((f) => `  - ${f}`).join('\n') + '\n');
  process.exit(1);
}
console.log(
  `OK — ${visible.length} produits publiés, ${hidden.length} masqué${hidden.length > 1 ? 's' : ''}` +
    `${hidden.length ? ` (${hidden.join(', ')})` : ''} : absents du catalogue` +
    `${files ? `, des ${files} fichiers de out/ et de toute URL directe` : ' (out/ non construit)'}.`,
);
