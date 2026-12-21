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

const LATIN_CHIPS = ['D17', 'Flouci', 'Virement', 'Wafacash'];
const AR_CHIPS = ['D17', 'فلوسي', 'تحويل بنكي', 'وفا كاش'];

const cards = [
  ['default', 'Paie tes abonnements <span class="hi">en dinars</span><br>sans carte internationale', 'ltr', SANS, LATIN_CHIPS],
  ['fr', 'Paie tes abonnements <span class="hi">en dinars</span><br>sans carte internationale', 'ltr', SANS, LATIN_CHIPS],
  ['en', 'Pay your subscriptions <span class="hi">in dinars</span><br>without an international card', 'ltr', SANS, ['D17', 'Flouci', 'Bank transfer', 'Wafacash']],
  ['ar', 'ادفع اشتراكاتك <span class="hi">بالدينار</span><br>دون بطاقة بنكية دولية', 'rtl', AR, AR_CHIPS],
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
  await b.close();
})();
