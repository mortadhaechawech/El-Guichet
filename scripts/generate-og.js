const { chromium } = require('playwright');
const fs = require('fs');

const card = (tagline, dir, fontStack, chips) => `<!doctype html><html dir="${dir}"><head><meta charset="utf-8">
<style>
  @font-face{font-family:B;src:local('Barlow');}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;display:flex;flex-direction:column;justify-content:center;gap:28px;
       padding:84px;background:#fff;font-family:${fontStack};
       background-image:radial-gradient(70% 90% at 88% 6%, #FEE9D1 0%, transparent 58%),
                        radial-gradient(60% 80% at -4% 0%, #EFD6FF 0%, transparent 52%);}
  /* The wordmark is Latin and must never be reordered by the bidi algorithm,
     so it carries its own dir="ltr" while the card itself stays RTL. */
  .brandwrap{display:flex}
  .brand{display:flex;align-items:baseline;font-size:46px;font-weight:800;letter-spacing:-1px;color:#1C252E}
  .brand .el{color:#637381}
  .dot{width:11px;height:11px;border-radius:50%;background:#FA541C;margin-inline-start:6px}
  h1{font-size:68px;line-height:1.14;font-weight:800;color:#1C252E;max-width:940px;letter-spacing:-1.5px}
  .hi{color:#FA541C}
  .row{display:flex;gap:14px;margin-top:10px;flex-wrap:wrap}
  .chip{padding:12px 22px;border:1px solid rgba(145,158,171,.32);border-radius:12px;font-size:25px;font-weight:600;color:#454F5B;background:#fff}
</style></head><body>
<div class="brandwrap"><div class="brand" dir="ltr"><span class="el">el</span><span>Guichet</span><span class="dot"></span></div></div>
<h1>${tagline}</h1>
<div class="row">${chips.map((c) => `<div class="chip">${c}</div>`).join('')}</div>
</body></html>`;

const SANS = `'DM Sans','Barlow','Noto Sans','DejaVu Sans',sans-serif`;
const AR = `'Noto Sans Arabic','Noto Naskh Arabic','DejaVu Sans',sans-serif`;

// The chips name the ways to pay, so they are read from the payment content
// file rather than typed here. A method switched off in /admin/paiements must
// not survive on the card that shows up when the site is shared.
const PAYMENTS = require('../src/data/payment-methods.json').filter((m) => m.enabled);
const chipsFor = (locale) => PAYMENTS.map((m) => m.short[locale]);

const cards = [
  ['default', 'Payez vos abonnements <span class="hi">en dinars</span><br>sans carte internationale', 'ltr', SANS, chipsFor('fr')],
  ['fr', 'Payez vos abonnements <span class="hi">en dinars</span><br>sans carte internationale', 'ltr', SANS, chipsFor('fr')],
  ['en', 'Pay your subscriptions <span class="hi">in dinars</span><br>without an international card', 'ltr', SANS, chipsFor('en')],
  ['ar', 'ادفع اشتراكاتك <span class="hi">بالدينار</span><br>دون بطاقة بنكية دولية', 'rtl', AR, chipsFor('ar')],
];

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (const [name, tagline, dir, font, chips] of cards) {
    await pg.setContent(card(tagline, dir, font, chips), { waitUntil: 'load' });
    await pg.waitForTimeout(200);
    await pg.screenshot({ path: `/home/user/El-Guichet/public/og/${name}.png` });
    console.log('og', name);
  }
  // App icons
  const icon = (size) => `<!doctype html><html><head><style>*{margin:0}body{width:${size}px;height:${size}px;display:grid;place-items:center;background:#1C252E;font-family:'DM Sans','DejaVu Sans',sans-serif}
  .w{position:relative;color:#fff;font-size:${size * 0.52}px;font-weight:800;line-height:1}
  .d{position:absolute;right:${-size * 0.12}px;bottom:${size * 0.06}px;width:${size * 0.14}px;height:${size * 0.14}px;border-radius:50%;background:#FA541C}</style></head>
  <body><div class="w">G<span class="d"></span></div></body></html>`;
  for (const s of [192, 512, 180]) {
    await ctx.close();
    const c2 = await b.newContext({ viewport: { width: s, height: s }, deviceScaleFactor: 1 });
    const p2 = await c2.newPage();
    await p2.setContent(icon(s), { waitUntil: 'load' });
    await p2.waitForTimeout(150);
    await p2.screenshot({ path: s === 180 ? '/home/user/El-Guichet/public/apple-touch-icon.png' : `/home/user/El-Guichet/public/icon-${s}.png` });
    console.log('icon', s);
  }

  // ---- One card per product and per category -------------------------
  //
  // A shared card means every product link on Facebook, WhatsApp or X looks
  // identical, which is exactly when people stop clicking. These carry the
  // product's own name, its own colour wash and its own logo where we have
  // one, so the preview says what the link is before the page loads.
  //
  // Generated once, committed, and served from /og — not rendered per request,
  // so there is no runtime cost and no function to keep warm.
  const products = require('../src/data/products.json');
  const categories = require('../src/data/categories.json');
  const brands = require('../src/data/brands.json');

  const esc = (v) =>
    String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /** The subject card: a tile, a name, a line of context, the payment chips. */
  const subject = ({ title, kicker, accent, logoDataUri, glyph }) => `<!doctype html><html><head><meta charset="utf-8">
<style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;display:flex;flex-direction:column;justify-content:center;gap:34px;
       padding:84px;background:#fff;font-family:${SANS};
       background-image:radial-gradient(72% 95% at 86% 4%, ${accent}2E 0%, transparent 60%),
                        radial-gradient(58% 78% at -4% 2%, ${accent}1A 0%, transparent 54%);}
  .top{display:flex;align-items:center;gap:30px}
  .tile{width:132px;height:132px;border-radius:30px;background:#fff;border:1px solid rgba(145,158,171,.20);
        display:grid;place-items:center;box-shadow:0 12px 32px rgba(28,37,46,.10);flex:none}
  .tile img{width:58%;height:58%;object-fit:contain}
  .tile .g{font-size:62px}
  .brand{display:flex;align-items:baseline;font-size:34px;font-weight:800;letter-spacing:-.6px;color:#1C252E}
  .brand .el{color:#637381}
  .dot{width:9px;height:9px;border-radius:50%;background:#FA541C;margin-inline-start:5px}
  .kick{font-size:27px;font-weight:600;color:#637381;margin-top:8px}
  h1{font-size:64px;line-height:1.12;font-weight:800;color:#1C252E;max-width:1000px;letter-spacing:-1.4px}
  .row{display:flex;gap:14px;flex-wrap:wrap}
  .chip{padding:11px 21px;border:1px solid rgba(145,158,171,.32);border-radius:12px;font-size:24px;font-weight:600;color:#454F5B;background:#fff}
</style></head><body>
<div class="top">
  <div class="tile">${logoDataUri ? `<img src="${logoDataUri}" alt="">` : `<span class="g">${glyph}</span>`}</div>
  <div>
    <div class="brand"><span class="el">el</span><span>Guichet</span><span class="dot"></span></div>
    <div class="kick">${esc(kicker)}</div>
  </div>
</div>
<h1>${esc(title)}</h1>
<div class="row">${chipsFor('fr').map((c) => `<div class="chip">${c}</div>`).join('')}</div>
</body></html>`;

  // A neutral mark for the products that keep their illustration. Deliberately
  // not a brand glyph: those are only used where the owner allows it.
  const GLYPH = '\u25C6';

  const ctx3 = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const pg3 = await ctx3.newPage();

  for (const p of products) {
    const entry = p.brandLogo ? brands[p.slug] : null;
    const logoDataUri = entry
      ? 'data:image/svg+xml;base64,' +
        fs.readFileSync(`/home/user/El-Guichet/public${entry.file}`).toString('base64')
      : null;
    await pg3.setContent(
      subject({
        title: `${p.name.fr} en Tunisie`,
        kicker: 'Payé en dinars, sur votre propre compte',
        accent: p.accentColor || '#FA541C',
        logoDataUri,
        glyph: GLYPH,
      }),
      { waitUntil: 'load' },
    );
    await pg3.waitForTimeout(120);
    await pg3.screenshot({ path: `/home/user/El-Guichet/public/og/produit-${p.slug}.png` });
  }
  console.log('og: ' + products.length + ' cartes produit');

  for (const c of categories) {
    await pg3.setContent(
      subject({
        title: `${c.name.fr} en Tunisie`,
        kicker: 'Payé en dinars, sans carte internationale',
        accent: c.accentColor || '#FA541C',
        logoDataUri: null,
        glyph: GLYPH,
      }),
      { waitUntil: 'load' },
    );
    await pg3.waitForTimeout(120);
    await pg3.screenshot({ path: `/home/user/El-Guichet/public/og/categorie-${c.slug}.png` });
  }
  console.log('og: ' + categories.length + ' cartes catégorie');

  await b.close();
})();
