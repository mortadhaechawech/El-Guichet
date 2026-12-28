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
 * Logos come from the `simple-icons` package and nowhere else. Each entry
 * there carries the brand's own guidelines URL, which is what docs/
 * logo-sources.md is built from. A brand simple-icons does not carry gets
 * its name set large instead: no mark is drawn by hand or taken from a
 * reseller.
 *
 * Run with `npm run art`. Not chained into the build: it needs a browser and
 * the fonts, and the output is committed.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const si = require('simple-icons');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public/art');
const products = require('../src/data/products.json');
const categories = require('../src/data/categories.json');

/*
 * Product slug -> simple-icons slug. Every one of these was checked against
 * the installed package; a name that stops resolving fails the run rather
 * than quietly dropping to text.
 *
 * Missing on purpose, because simple-icons does not carry them (several were
 * withdrawn at the brand's request): ChatGPT, Canva, Microsoft, LinkedIn,
 * Adobe, CapCut, Xbox, AWS, Free Fire, Runway, Gamma, QuillBot, Vecteezy,
 * Motion Array, Epidemic Sound, Mobbin, Manus, Factory, TOD. Those use the
 * lettered tile.
 */
const LOGOS = {
  'claude-pro': 'claude',
  'google-ai-pro': 'googlegemini',
  supergrok: 'x',
  'figma-professional': 'figma',
  'notion-business': 'notion',
  'freepik-premium': 'freepik',
  envato: 'envato',
  'spotify-premium': 'spotify',
  'youtube-premium': 'youtube',
  netflix: 'netflix',
  'coursera-plus': 'coursera',
  'datacamp-premium': 'datacamp',
  'udemy-cours': 'udemy',
  'github-copilot': 'githubcopilot',
  'compte-developpeur-google-play': 'googleplay',
  'apple-developer-program': 'apple',
  'steam-wallet': 'steam',
  psn: 'playstation',
  'carte-google-play': 'googleplay',
  'carte-apple': 'apple',
  nordvpn: 'nordvpn',
};

/*
 * Logos taken straight from the brand's own guidelines page, kept in
 * assets/brands/ with their provenance in sources.json. Used only where the
 * brand publishes a kit AND its rules allow a third party to display it.
 *
 * LinkedIn publishes one too, and is deliberately absent: its guidelines say
 * the brand "may only be used as outlined in these guidelines or with express
 * written permission". Adobe, Microsoft, Xbox, Canva and AWS publish no kit a
 * reseller may take; AWS licenses only the "Powered by AWS" logo, to its own
 * customers. Those products keep the lettered tile.
 */
const BRANDS = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/brands/sources.json'), 'utf8'));
const VENDORED = {
  'chatgpt-plus': 'chatgpt-lockup-white.svg',
  'chatgpt-go': 'chatgpt-lockup-white.svg',
};

/*
 * Why a product has no logo. Written from what was actually checked on each
 * brand's own pages on 28 December 2026, not guessed.
 */
const NO_LOGO = {
  'linkedin-premium':
    'LinkedIn publie un kit, mais sa charte réserve la marque à ses propres règles ou à une autorisation écrite.',
  'microsoft-365': 'Aucun kit public téléchargeable trouvé.',
  'adobe-creative-cloud-pro': 'Aucun kit public téléchargeable trouvé.',
  'canva-pro': 'Le pôle de marque Canva n’expose aucun fichier téléchargeable.',
  xbox: 'Aucun kit public téléchargeable trouvé.',
  'paiement-cloud-hebergement-domaine':
    'AWS ne concède que le logo « Powered by AWS », à ses propres clients.',
  'capcut-pro': 'Aucune page de charte accessible.',
  'free-fire-diamants': 'Aucune page de charte accessible.',
};

const ICONS = {};
for (const icon of Object.values(si)) if (icon && icon.slug) ICONS[icon.slug] = icon;

/* Words that name an edition rather than the product. */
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
 * Xbox's yellow until white held would have stopped being their colour. What
 * adapts is the ink. On a light ground the glyph is drawn in a near-black
 * mixed from the brand itself rather than in white, which keeps the mark
 * readable without recolouring it into something it is not. Monochrome is
 * how simple-icons publishes these tracings in the first place.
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
  /* The picture fills its frame edge to edge, the way a shop like Digidar
     does it: no floating tile on a pale wash, no tilt, no cast shadow. The
     brand's colour is the panel. */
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
     <div class="strip"></div>`,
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
      background:${g.veil};z-index:2}`,
  );
}

/* ---- template: subscription panel ----------------------------------- */
function tile({ title, label, g, logo }) {
  const named = Boolean(logo);
  return SHELL(
    `${logo ? `<div class="mark">${logo}</div>` : ''}
     <h1 class="${named ? 'under' : 'solo'}">${esc(title)}${label ? ` <span>${esc(label)}</span>` : ''}</h1>`,
    `.logo{fill:${g.ink}}
    body{background:linear-gradient(145deg,${g.light} 0%,${g.base} 50%,${g.dark} 100%)}
    body::after{content:'';position:absolute;inset:0;
      background:radial-gradient(74% 50% at 16% 4%,rgba(255,255,255,.18),transparent 62%)}
    .mark{position:absolute;left:0;right:0;top:186px;z-index:2;display:grid;place-items:center}
    /* An official file is scaled, never redrawn: the svg keeps its own fills
       and its own clear space, and only the box around it is sized. */
    .vendor{width:588px}
    .vendor svg{width:100%;height:auto;display:block}
    h1{position:absolute;left:56px;right:56px;z-index:2;text-align:center;color:${g.ink};
      font-family:'Barlow','Inter',sans-serif;font-weight:800;line-height:1.02;letter-spacing:-1.5px;
      text-wrap:balance}
    h1 span{color:${g.accent}}
    /* With a mark above it the name sits under; alone, it owns the middle. */
    .under{top:534px;font-size:${fit(title, 92)}px}
    .solo{top:50%;transform:translateY(-50%);font-size:${fit(title, 132)}px}`,
  );
}

/* --------------------------------------------------------------------- */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]));
  const credits = [];

  const missing = Object.entries(LOGOS).filter(([, s]) => !ICONS[s]);
  if (missing.length) {
    console.error('simple-icons ne contient plus : ' + missing.map(([p, s]) => `${p} -> ${s}`).join(', '));
    process.exit(1);
  }

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  let big = 0;

  for (const product of products) {
    const cat = byId[product.category];
    const vendorFile = VENDORED[product.slug];
    const vendor = vendorFile ? BRANDS[vendorFile] : null;
    const icon = vendor ? null : ICONS[LOGOS[product.slug]];
    const brand = vendor
      ? vendor.ground
      : icon
        ? `#${icon.hex}`
        : product.accentColor || (cat && cat.accentColor) || '#FA541C';
    const g = palette(brand);
    const { title, label } = wording(product);
    const asCard = product.activationMethod === 'gift-card-code';
    const size = asCard ? 250 : 288;
    const logo = vendor
      ? `<div class="vendor">${fs.readFileSync(path.join(ROOT, 'assets/brands', vendorFile), 'utf8')}</div>`
      : icon
        ? `<svg class="logo" role="img" viewBox="0 0 24 24" width="${size}" height="${size}"><path d="${icon.path}"/></svg>`
        : '';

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
      logo: vendor ? vendor.brand : icon ? icon.title : null,
      source: vendor ? vendor.guidelines : icon ? icon.source : null,
      origin: vendor ? 'charte' : icon ? 'simple-icons' : null,
      rules: vendor ? vendor.rules : null,
      hex: brand,
    });
  }

  await browser.close();

  const withLogo = credits.filter((c) => c.logo);
  const fromBrand = withLogo.filter((c) => c.origin === 'charte');
  const fromSimple = withLogo.filter((c) => c.origin === 'simple-icons');
  const siVersion = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'node_modules/simple-icons/package.json'), 'utf8'),
  ).version;

  const lines = [
    '# Sources des logos',
    '',
    "Généré par `npm run art`. Ne pas modifier à la main : la provenance des fichiers de `assets/brands/` se corrige dans `assets/brands/sources.json`.",
    '',
    "Aucun logo n'est repris du site d'un revendeur, aucun n'est redessiné, recadré ni déformé, et aucune couleur de marque n'est modifiée.",
    '',
    'Les marques et logos cités appartiennent à leurs propriétaires respectifs. elGuichet n’est affilié à aucune d’elles.',
    '',
    `## Repris de la charte de la marque (${fromBrand.length})`,
    '',
    "Fichier téléchargé sur la page de charte de la marque elle-même, conservé tel quel dans `assets/brands/`.",
    '',
    ...fromBrand.flatMap((c) => [
      `### ${c.logo} — \`${c.slug}\``,
      '',
      `- Charte : ${c.source}`,
      `- Règles : ${c.rules}`,
      '',
    ]),
    `## Repris de simple-icons (${fromSimple.length})`,
    '',
    `Le paquet [simple-icons](https://simpleicons.org) (v${siVersion}) publie ses tracés sous CC0 et cite, pour chaque marque, la page dont le tracé est repris. C'est cette page qui figure ci-dessous. Les tracés y sont monochromes : ils sont posés en blanc, ou en un ton sombre tiré de la marque quand sa couleur est trop claire pour que du blanc reste lisible.`,
    '',
    '| Produit | Marque | Couleur | Source citée par simple-icons |',
    '| --- | --- | --- | --- |',
    ...fromSimple.map((c) => `| \`${c.slug}\` | ${c.logo} | \`${c.hex}\` | ${c.source} |`),
    '',
    `## Sans logo (${credits.length - withLogo.length})`,
    '',
    "Pour ces produits, aucune source utilisable n'a été trouvée : soit la marque ne publie pas de fichier qu'un tiers puisse reprendre, soit sa charte l'interdit, soit elle n'a pas de marque publiée — c'est le cas des 17 serveurs IPTV. Leur vignette porte le nom du produit en grand. Aucun logo n'est inventé.",
    '',
    '| Produit | Pourquoi |',
    '| --- | --- |',
    ...credits.filter((c) => !c.logo).map((c) => `| \`${c.slug}\` | ${NO_LOGO[c.slug] || 'Pas de marque publiée.'} |`),
    '',
  ];
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/logo-sources.md'), lines.join('\n'));

  console.log(
    `art: ${credits.length} images (+ autant en 400 px) -> public/art  (${withLogo.length} avec logo, ` +
      `${credits.length - withLogo.length} en toutes lettres` +
      (big ? `, ${big} au-dessus de 60 Ko` : '') +
      ')',
  );
})();
