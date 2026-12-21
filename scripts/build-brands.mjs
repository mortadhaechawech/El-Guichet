/**
 * Vendors brand logos from simple-icons into public/brands/.
 *
 * Why vendor rather than fetch at runtime: the site never hotlinks a logo, so
 * no visitor's browser talks to a third party, the CSP stays `img-src 'self'`,
 * and a logo cannot change or vanish under us. The SVGs are committed; this
 * script regenerates them when simple-icons is upgraded.
 *
 *   npm run brands
 *
 * simple-icons ships CC0 glyphs (see its DISCLAIMER.md). CC0 covers the SVG
 * file; it does not grant trademark rights, which is why every brand here was
 * checked against its owner's own published rules, and why the ones that
 * forbid third-party logo use are absent from the map below rather than
 * quietly included.
 *
 * Each icon is written with its brand colour baked in, because the logos are
 * rendered through <img> where `currentColor` does not resolve. The colour is
 * simple-icons' recorded official hex, so this reproduces the brand's own
 * colour rather than inventing one.
 */

import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public', 'brands');
const MANIFEST = join(ROOT, 'src', 'data', 'brands.json');
const PRODUCTS_DIR = join(ROOT, 'content', 'products');

/**
 * Product slug -> simple-icons export name.
 *
 * A product is in this map only if BOTH hold:
 *   1. simple-icons carries the brand (CC0 artwork, not redrawn by us), and
 *   2. the brand's own published rules do not forbid a third party showing it.
 *
 * Everything else keeps its generated illustration. The reasons are in
 * BRAND-LOGOS.md, with the quote that decided each one, so this stays a
 * checked list and not a habit.
 */
const MAP = {
  'carte-google-play': 'siGoogleplay',
  'claude-pro': 'siClaude',
  'compte-developpeur-google-play': 'siGoogleplay',
  'coursera-plus': 'siCoursera',
  'github-copilot': 'siGithubcopilot',
  'google-ai-pro': 'siGooglegemini',
  netflix: 'siNetflix',
  psn: 'siPlaystation',
  'spotify-premium': 'siSpotify',
  'steam-wallet': 'siSteam',
  'udemy-cours': 'siUdemy',
  'youtube-premium': 'siYoutube',
};

/**
 * Colours overridden from simple-icons' recorded hex, with the brand's own
 * rule as the reason. simple-icons stores one hex per brand; where the owner
 * publishes a different value for the mark as we use it, theirs wins.
 */
const COLOUR_RULES = {
  // brand.netflix.com: the N Symbol "always appears in its signature color",
  // Netflix Red HEX E50914. simple-icons records the same value; pinned here
  // so an upstream change cannot silently repaint it.
  siNetflix: '#E50914',
};

function main() {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const manifest = {};
  const written = new Set();

  for (const [productSlug, exportName] of Object.entries(MAP)) {
    const icon = simpleIcons[exportName];
    if (!icon) throw new Error(`simple-icons has no "${exportName}" (product ${productSlug})`);

    const hex = COLOUR_RULES[exportName] ?? `#${icon.hex}`;
    const file = `${icon.slug}.svg`;

    if (!written.has(file)) {
      // simple-icons gives a bare 24x24 glyph with no fill. The brand colour
      // goes on the <svg> so the <path> inherits it, and the <title> stays:
      // it is the accessible name when the file is opened on its own.
      const svg = icon.svg.replace('<svg ', `<svg fill="${hex}" `);
      if (!svg.includes(`fill="${hex}"`)) throw new Error(`could not colour ${file}`);
      writeFileSync(join(OUT_DIR, file), `${svg}\n`);
      written.add(file);
    }

    manifest[productSlug] = {
      file: `/brands/${file}`,
      title: icon.title,
      hex,
      source: 'simple-icons',
    };
  }

  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  // A product file naming a brand we did not write would render nothing.
  const declared = readdirSync(PRODUCTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(PRODUCTS_DIR, f), 'utf8')))
    .filter((p) => p.brandLogo);
  for (const p of declared) {
    if (!manifest[p.slug]) throw new Error(`${p.slug}.json sets "brandLogo" but no logo is mapped for it`);
  }

  const covered = Object.keys(manifest).length;
  const total = readdirSync(PRODUCTS_DIR).filter((f) => f.endsWith('.json')).length;
  console.log(
    `brands: ${written.size} logos -> public/brands/ (${covered} of ${total} products; ${total - covered} keep their illustration)`,
  );
}

main();
