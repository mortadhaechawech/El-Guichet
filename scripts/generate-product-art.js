/*
 * One 3D box per product, rendered here rather than drawn by hand.
 *
 * The reference sites show each subscription as a boxed retail product. We do
 * the same, in elGuichet's own style and with elGuichet's own parts: the
 * category's colour and icon, and the product's name set as text. No mark
 * belonging to another company is reproduced, so nothing here needs a licence.
 *
 * The background is transparent: ProductArt already centres an image on the
 * category wash, so the box drops onto that wash the way the reference's box
 * sits on its plain backdrop, and no layout changes.
 *
 * Output: public/art/<slug>.png, picked up automatically by the site.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
// sharp already ships with Next. WebP cuts these flat-colour boxes to about a
// fifth of the PNG, which matters when a shop page holds fifty of them.
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public/art');

const products = require('../src/data/products.json');
const categories = require('../src/data/categories.json');

// The icon set lives in a TSX component. Reading the path data straight out of
// it keeps the box and the site on one set of icons: add an icon there and the
// box uses it, with no second copy to forget.
const SRC = fs.readFileSync(path.join(ROOT, 'src/components/ui/Iconify.tsx'), 'utf8');
const BODY = SRC.slice(SRC.indexOf('const PATHS'), SRC.indexOf('};', SRC.indexOf('const PATHS')));
const ICONS = {};
for (const m of BODY.matchAll(/^\s{2}([A-Za-z0-9]+):\s*'([^']+)'/gm)) ICONS[m[1]] = m[2];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SANS = `'DM Sans','Barlow','Noto Sans','DejaVu Sans',sans-serif`;

const box = ({ name, category, accent, icon }) => `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:740px;height:950px;display:grid;place-items:center;background:transparent;font-family:${SANS}}
  /* The shadow lives on a wrapper, never on .box: a filter on the element that
     carries transform-style:preserve-3d forces it back to flat, which hides
     the spine and the top and leaves a flat card. */
  .shadow{filter:drop-shadow(-22px 28px 30px rgba(16,24,40,.26))}
  .scene{perspective:2400px}
  /* Faces are centred on the box, then pushed out to their own plane. Turning
     the box to the right brings its left side into view, which is the side the
     spine sits on, exactly as a package stands on a shelf. */
  .box{position:relative;width:520px;height:720px;transform-style:preserve-3d;
       transform:rotateX(2deg) rotateY(19deg)}
  .face{position:absolute;left:50%;top:50%}
  .front{width:520px;height:720px;margin:-360px 0 0 -260px;transform:translateZ(58px);
         background:linear-gradient(152deg,#fff 0%,#fff 54%,#F6F8FA 100%);border-radius:3px;
         display:flex;flex-direction:column;align-items:center;padding:66px 46px 0;overflow:hidden}
  .spine{width:116px;height:720px;margin:-360px 0 0 -58px;
         transform:rotateY(-90deg) translateZ(260px);
         background:linear-gradient(100deg,var(--aDark) 0%,var(--a) 100%);border-radius:3px;
         display:flex;align-items:center;justify-content:center}
  /* writing-mode, not rotate(): a rotated label is still LAID OUT at its full
     width, and on a face turned 90 degrees that width runs in depth, straight
     at the camera, which wrecks the perspective. Vertical writing keeps the
     label inside the spine's 116px. */
  .spine span{writing-mode:vertical-rl;white-space:nowrap;max-height:620px;overflow:hidden;
              color:#fff;font-weight:800;font-size:27px;letter-spacing:.4px}
  .top{width:520px;height:116px;margin:-58px 0 0 -260px;
       transform:rotateX(90deg) translateZ(360px);
       background:linear-gradient(170deg,#F2F4F7,#D7DCE2);border-radius:3px}
  .kick{position:relative;z-index:1;font-size:21px;font-weight:700;letter-spacing:2.6px;
        text-transform:uppercase;color:var(--a);text-align:center;line-height:1.3}
  .art{position:relative;z-index:1;margin-top:54px;width:224px;height:224px;border-radius:52px;
       display:grid;place-items:center;
       background:linear-gradient(150deg,color-mix(in srgb,var(--a) 22%,#fff) 0%,color-mix(in srgb,var(--a) 7%,#fff) 100%);
       box-shadow:inset 0 2px 0 rgba(255,255,255,.9)}
  .art svg{width:124px;height:124px;color:var(--a)}
  h1{position:relative;z-index:1;margin-top:48px;font-size:52px;line-height:1.1;font-weight:800;
     color:#1C252E;text-align:center;letter-spacing:-1.2px;text-wrap:balance;
     display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  /* A wave of the category colour along the foot, echoing the site's curves. */
  .wave{position:absolute;left:-12%;bottom:-150px;width:124%;height:320px;border-radius:50%;
        background:linear-gradient(180deg,color-mix(in srgb,var(--a) 28%,#fff) 0%,color-mix(in srgb,var(--a) 12%,#fff) 100%)}
</style></head><body>
<div class="shadow"><div class="scene"><div class="box" style="--a:${accent};--aDark:color-mix(in srgb,${accent} 70%, #000)">
  <div class="face top"></div>
  <div class="face spine"><span>${esc(name)}</span></div>
  <div class="face front">
    <div class="wave"></div>
    <div class="kick">${esc(category)}</div>
    <div class="art"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="${icon}"/></svg></div>
    <h1>${esc(name)}</h1>
  </div>
</div></div></div>
</body></html>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 740, height: 950 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();

  let n = 0;
  const missing = new Set();
  for (const p of products) {
    const cat = categories.find((c) => c.id === p.category);
    const iconName = cat?.icon || 'tag';
    const icon = ICONS[iconName];
    if (!icon) { missing.add(iconName); continue; }
    await pg.setContent(
      box({
        name: p.name.fr,
        category: cat?.name.fr || '',
        accent: cat?.accentColor || '#FA541C',
        icon,
      }),
      { waitUntil: 'load' },
    );
    await pg.waitForTimeout(90);
    const png = await pg.screenshot({ omitBackground: true });
    await sharp(png).webp({ quality: 90, alphaQuality: 90 }).toFile(path.join(OUT, `${p.slug}.webp`));
    n += 1;
  }
  await b.close();
  if (missing.size) {
    console.error('art: icône introuvable -> ' + [...missing].join(', '));
    process.exit(1);
  }
  console.log('art: ' + n + ' boîtes produit');
})();
