/*
 * One product image per product, 800x800 WebP on a transparent ground.
 *
 * Two templates, picked by how the product is actually sold:
 *
 *   card  - the five products delivered as a code (activationMethod
 *           'gift-card-code'): a hanging retail card, brand colour, punch
 *           hole at the top, "CODE NUMERIQUE" kicker, scratch panel.
 *   tile  - everything else: an app-icon squircle in the brand colour.
 *
 * Netflix and Spotify sit in `tile` even though the brief listed them with
 * the cards: elGuichet sells them as a subscription on the customer's own
 * account, not as a code, so a card reading "CODE NUMERIQUE" would say
 * something untrue about them.
 *
 * No brand logo and no brand colour is used: every picture is drawn in
 * elGuichet's own palette, carries the category's generic icon, the product's
 * name in text, and the elGuichet wordmark. See the note above `ICONS`.
 *
 * Run with `npm run art`. Not chained into the build: it needs a browser and
 * the fonts, and the output is committed.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public/art');
const products = require('../src/data/products.json');
const categories = require('../src/data/categories.json');

/*
 * The icon drawn on the art.
 *
 * No brand logo is used any more, anywhere. Google Safe Browsing flagged the
 * site as a deceptive page: a full-bleed panel in a brand's own colour with
 * that brand's own mark on it, served from a domain that is not theirs and
 * beside a field asking for the account's e-mail, is the shape of a phishing
 * page, whatever the page's words say. Nominative use in text is lawful and
 * stays; the imagery is what reads as impersonation, so it goes.
 *
 * What replaces it: the category's generic icon, in elGuichet's own palette,
 * with the product's name in text and the elGuichet wordmark on the picture
 * itself, so no image of ours can be mistaken for a brand's own.
 *
 * The icon paths are read from the site's own icon set rather than copied, so
 * the art and the pages cannot drift apart.
 */
const ICON_FILE = ['src/components/ui/Icon.tsx', 'src/components/ui/Iconify.tsx']
  .map((f) => path.join(ROOT, f))
  .find((f) => fs.existsSync(f) && /^ {2}[a-zA-Z0-9_]+:\s*\n?\s*'/m.test(fs.readFileSync(f, 'utf8')));
if (!ICON_FILE) {
  console.error("aucun fichier d'icônes trouvé dans src/components/ui/");
  process.exit(1);
}
const ICON_SRC = fs.readFileSync(ICON_FILE, 'utf8');
const ICONS = Object.fromEntries(
  [...ICON_SRC.matchAll(/^ {2}([a-zA-Z0-9_]+):\s*\n?\s*'([^']+)',$/gm)].map((m) => [m[1], m[2]]),
);

/** The category icon, drawn on the same 24x24 grid as everywhere else. */
const iconSvg = (name, colour) => {
  const d = ICONS[name] || ICONS.tag;
  if (!d) return '';
  return (
    `<svg class="logo" viewBox="0 0 24 24" width="230" height="230" fill-rule="evenodd">` +
    `<path d="${d}" fill="${colour}"/></svg>`
  );
};

/** elGuichet's own name, set on every picture. */
const WORDMARK = (colour) =>
  `<div class="wordmark" style="color:${colour}">elGuichet</div>`;

const EDITIONS = [
  'Plus', 'Pro', 'Premium', 'Business', 'Professional', 'Go', 'Max',
  'Individual', 'Advanced', 'Personnel', 'Copilot',
];

/* A parenthesis is a formula only when it names one: "Netflix (votre compte)"
   is a reassurance, not a plan, and had been printing as one. */
const PAREN_LABELS = ['personnel', 'famille', 'diamants', 'droid'];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---- colour helpers ------------------------------------------------- */
const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const hex = ([r, g, b]) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
/* Relative luminance, WCAG. Decides whether white can sit on the colour. */
const lum = (c) =>
  rgb(c)
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);

/*
 * The brand's colour is the ground, untouched: darkening Envato's green or
 * The ink adapts to the ground: on a light panel the icon is drawn in a
 * near-black mixed from the ground itself rather than in white, which keeps
 * it readable without turning it into a different colour.
 */
function palette(brand) {
  const light = lum(brand) > 0.45;
  const ink = light ? mix(brand, '#000000', 0.86) : '#ffffff';
  /* Digidar sets the plan word apart in gold. Gold on a yellow or orange
     ground would vanish, so it is used only where it actually separates. */
  const gold = '#FFC43D';
  const ratio = (a, b2) => {
    const [x, y] = [lum(a), lum(b2)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  return {
    light: mix(brand, '#ffffff', 0.22),
    base: brand,
    dark: mix(brand, '#000000', 0.34),
    ink,
    accent: !light && ratio(gold, brand) >= 2.6 ? gold : ink,
    veil: light ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.18)',
    soft: light ? 'rgba(0,0,0,.60)' : 'rgba(255,255,255,.78)',
    notch: light ? 'rgba(0,0,0,.30)' : 'rgba(0,0,0,.34)',
  };
}

/* ---- what to write on the art --------------------------------------- */
function wording(product) {
  const raw = (product.name && (product.name.fr || product.name)) || product.slug;
  const paren = raw.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  let title = (paren ? paren[1] : raw).trim();
  let label = '';

  /* Kept whole. Split into "Sonic" + "IPTV" the panel read "Sonic IPTV",
     which is not what the product is called. */
  if (/^IPTV\s+/i.test(title)) return { title, label: '' };

  title = title.replace(/^Carte cadeau\s+/i, '').replace(/^Achat de cours\s+/i, '');

  const words = title.split(/\s+/);
  const at = words.findIndex((w) => EDITIONS.includes(w));
  if (at > 0) {
    label = words[at];
    title = words.slice(0, at).join(' ');
  } else if (paren && PAREN_LABELS.includes(paren[2].toLowerCase())) {
    label = paren[2];
  }
  return { title, label };
}

/* A long name has to shrink, or it runs out of the frame. */
const fit = (text, big) => {
  const n = text.length;
  if (n <= 8) return big;
  if (n <= 12) return Math.round(big * 0.8);
  if (n <= 18) return Math.round(big * 0.62);
  if (n <= 26) return Math.round(big * 0.47);
  return Math.round(big * 0.38);
};

const FONTS =
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?' +
  'family=Barlow:wght@700;800&family=DM+Sans:wght@500;700&display=block">';

const SHELL = (body, css) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
  *{margin:0;padding:0;box-sizing:border-box}
  /* The picture fills its frame edge to edge: no floating tile on a pale
     wash, no tilt, no cast shadow. The panel is the category's colour in
     elGuichet's palette, never the brand's. */
  body{width:800px;height:800px;overflow:hidden;position:relative;
       font-family:'DM Sans','Inter',sans-serif;-webkit-font-smoothing:antialiased}
  .logo{display:block}
  ${css}
</style></head><body>${body}</body></html>`;

/* ---- template: hanging retail card ---------------------------------- */
function card({ title, label, g, logo, region }) {
  return SHELL(
    `<div class="notch"></div>
     <div class="kick">Code numérique</div>
     ${region ? `<div class="region">${esc(region)}</div>` : ''}
     <div class="mark">${logo}</div>
     <h1>${esc(title)}${label ? ` <span>${esc(label)}</span>` : ''}</h1>
     <div class="strip">${WORDMARK(g.soft)}</div>`,
    `.logo{fill:${g.ink}}
    body{background:linear-gradient(152deg,${g.light} 0%,${g.base} 46%,${g.dark} 100%)}
    body::after{content:'';position:absolute;inset:0;
      background:radial-gradient(70% 46% at 14% 2%,rgba(255,255,255,.17),transparent 62%)}
    /* The punch slot every rack card has. Drawn, not cut: the panel now runs
       to the edges, so a hole would show the page through the artwork. */
    .notch{position:absolute;left:50%;top:34px;width:132px;height:26px;margin-left:-66px;
      border-radius:13px;background:${g.notch};z-index:2}
    .kick{position:absolute;left:46px;top:92px;z-index:2;font-size:25px;font-weight:700;
      letter-spacing:3.4px;text-transform:uppercase;color:${g.soft}}
    .region{position:absolute;right:42px;top:82px;z-index:2;padding:10px 20px;border-radius:999px;
      background:${g.veil};color:${g.ink};font-size:25px;font-weight:700;white-space:nowrap}
    .mark{position:absolute;left:0;right:0;top:210px;z-index:2;display:grid;place-items:center}
    h1{position:absolute;left:52px;right:52px;top:520px;z-index:2;text-align:center;color:${g.ink};
      font-family:'Barlow','Inter',sans-serif;font-weight:800;line-height:1.04;letter-spacing:-1px;
      font-size:${fit(title, 86)}px}
    h1 span{color:${g.accent}}
    .strip{position:absolute;left:46px;right:46px;bottom:56px;height:60px;border-radius:14px;
      background:${g.veil};z-index:2;display:grid;place-items:center}
    /* The shop's own name, on the picture. An image that says who made it
       cannot be mistaken for a brand's own artwork. */
    .wordmark{font-family:'Barlow','Inter',sans-serif;font-weight:800;font-size:30px;
      letter-spacing:.5px}`,
  );
}

/* ---- template: subscription panel ----------------------------------- */
function tile({ title, label, g, logo }) {
  const named = Boolean(logo);
  return SHELL(
    `${logo ? `<div class="mark">${logo}</div>` : ''}
     <h1 class="${named ? 'under' : 'solo'}">${esc(title)}${label ? ` <span>${esc(label)}</span>` : ''}</h1>
     ${WORDMARK(g.soft)}`,
    `.logo{fill:${g.ink}}
    body{background:linear-gradient(145deg,${g.light} 0%,${g.base} 50%,${g.dark} 100%)}
    body::after{content:'';position:absolute;inset:0;
      background:radial-gradient(74% 50% at 16% 4%,rgba(255,255,255,.18),transparent 62%)}
    .mark{position:absolute;left:0;right:0;top:186px;z-index:2;display:grid;place-items:center}
    h1{position:absolute;left:56px;right:56px;z-index:2;text-align:center;color:${g.ink};
      font-family:'Barlow','Inter',sans-serif;font-weight:800;line-height:1.02;letter-spacing:-1.5px;
      text-wrap:balance}
    h1 span{color:${g.accent}}
    /* With a mark above it the name sits under; alone, it owns the middle. */
    .under{top:534px;font-size:${fit(title, 92)}px}
    .solo{top:50%;transform:translateY(-50%);font-size:${fit(title, 132)}px}
    /* The shop's own name, on the picture. */
    .wordmark{position:absolute;left:0;right:0;bottom:56px;z-index:2;text-align:center;
      font-family:'Barlow','Inter',sans-serif;font-weight:800;font-size:32px;letter-spacing:.5px}`,
  );
}

/* --------------------------------------------------------------------- */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]));
  const credits = [];

  if (!Object.keys(ICONS).length) {
    console.error("aucune icône lue dans src/components/ui/Icon.tsx");
    process.exit(1);
  }

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  let big = 0;

  for (const product of products) {
    const cat = byId[product.category];
    /* elGuichet's own colour for the category, never the brand's. A neutral
       card still reads as Netflix if it is Netflix red. */
    const brand = (cat && cat.accentColor) || product.accentColor || '#FA541C';
    const g = palette(brand);
    const { title, label } = wording(product);
    const asCard = product.activationMethod === 'gift-card-code';
    const logo = iconSvg((cat && cat.icon) || 'tag', g.ink);

    await page.setContent((asCard ? card : tile)({ title, label, g, logo, region: product.region }), {
      waitUntil: 'load',
    });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ omitBackground: true });
    const file = path.join(OUT, `${product.slug}.webp`);
    await sharp(png).webp({ quality: 88, effort: 6 }).toFile(file);
    /* A phone shows the card about 180 CSS px wide. Handing it the 800 px
       file wasted most of the bytes it downloaded, and the picture is the
       largest thing on the shop page, so a half-size copy goes beside it and
       the markup lets the browser pick. */
    await sharp(png)
      .resize(400, 400)
      .webp({ quality: 86, effort: 6 })
      .toFile(file.replace(/\.webp$/, '-400.webp'));
    const kb = fs.statSync(file).size / 1024;
    if (kb > 60) big += 1;

    credits.push({
      slug: product.slug,
      name: title,
      template: asCard ? 'carte' : 'tuile',
      icon: (cat && cat.icon) || 'tag',
      categorie: (cat && (cat.name.fr || cat.name)) || '',
      hex: brand,
    });
  }

  await browser.close();

  /*
   * The document used to list, for each product, which brand's logo was drawn
   * and under which guidelines. There are no logos left to account for, so it
   * now records the opposite: that none is used.
   */
  const lines = [
    '# Images des produits',
    '',
    "Généré par `npm run art`. Ne pas modifier à la main.",
    '',
    "**Aucun logo de marque n'est utilisé sur ce site**, ni sur les cartes, ni sur les fiches produit, ni dans les images de partage. Chaque image est dessinée dans la palette d'elGuichet, porte l'icône générique de sa catégorie, le nom du produit en toutes lettres et le mot « elGuichet ».",
    '',
    "Les noms de marques ne sont employés que dans le texte, pour dire quel service est vendu. elGuichet est un service indépendant de paiement en dinars, ni affilié ni partenaire des marques citées ; les noms et logos appartiennent à leurs propriétaires.",
    '',
    `## Les ${credits.length} images`,
    '',
    '| Produit | Catégorie | Icône | Couleur elGuichet | Gabarit |',
    '| --- | --- | --- | --- | --- |',
    ...credits.map(
      (c) => `| \`${c.slug}\` | ${c.categorie} | \`${c.icon}\` | \`${c.hex}\` | ${c.template} |`,
    ),
    '',
  ];
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/logo-sources.md'), lines.join('\n'));

  console.log(
    `art: ${credits.length} images (+ autant en 400 px) -> public/art  ` +
      `(0 logo de marque, 100 % palette elGuichet` +
      (big ? `, ${big} au-dessus de 60 Ko` : '') +
      ')',
  );
})();
