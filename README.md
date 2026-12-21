# elGuichet

The storefront for **elguichet.tn** — a Tunisian service that pays for international
subscriptions and gift cards on your behalf, in Tunisian dinars.

It is a **static site**: no backend, no database, no user accounts and no online
payment. Every order is placed through WhatsApp.

- **Stack** — Next.js 15 (App Router, `output: 'export'`), TypeScript, MUI v7, framer-motion, MDX
- **Languages** — French (default, no URL prefix), Arabic (full RTL), English
- **Deploy target** — Netlify, serving the exported `out/` directory

---

## Getting started

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run check
```

`npm run check` runs the type checker, ESLint and a full production build — run it
before every deploy.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server on <http://localhost:3000> |
| `npm run build` | Static export into `out/` |
| `npm run preview` | Serves the built `out/` on <http://localhost:3000> |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run og` | Regenerates the Open Graph cards in `public/og/` |
| `npm run check` | typecheck + lint + build |

---

## Everything the owner has to fill in

All of it lives in **`src/config.ts`**. Search that file for `TODO`.

| What | Where | Note |
| --- | --- | --- |
| Umami website ID | `ANALYTICS.websiteId` + `enabled: true` | Already set; swap it if you move to another Umami site |
| ~~WhatsApp number~~ | `WHATSAPP.number` | **Done** — set to the real business number |
| ~~WhatsApp number as displayed~~ | `WHATSAPP.display` | **Done** — keep in step with the one above |
| Opening hours | `WHATSAPP.hours` | One line per language |
| D17 number | `PAYMENT_METHODS[d17].details` | |
| Flouci number | `PAYMENT_METHODS[flouci].details` | |
| Bank, account holder, RIB | `PAYMENT_METHODS[bank].details` | |
| Wafacash beneficiary and city | `PAYMENT_METHODS[wafacash].details` | |
| Social links | `SOCIAL` | Leave a value as `null` to hide that icon |
| Support email | `CONTACT.email` | `null` shows "WhatsApp only" instead |
| Prices | **/admin** or `content/products/*.json` | Every product ships at `0` — see below |
| Logo | `src/components/ui/Logo.tsx` | Currently a text wordmark |

> **Nothing in `src/config.ts` is secret.** It is compiled into a public static
> site, so never put a password, an API key or a card number in it.

### Changing the WhatsApp number

```bash
# src/config.ts
export const WHATSAPP = {
  number: '21612345678',       // digits only
  display: '+216 12 345 678',  // shown to humans
  ...
```

Nothing else needs touching: the header button, the floating button, the mobile
bar, every product page and the contact page all read from here.

---

## Editing the catalogue

Products live in **`src/data/products.json`**. No code changes are needed to add,
remove, reprice or restock one.

```jsonc
{
  "id": "chatgpt-plus",
  "slug": "chatgpt-plus",             // the URL: /boutique/chatgpt-plus/
  "name": "ChatGPT Plus",             // plain text, no logo, no artwork
  "category": "ai",                   // an id from src/data/categories.json
  "description": { "fr": "…", "ar": "…", "en": "…" },
  "plans": [
    {
      "label": { "fr": "1 mois", "ar": "شهر واحد", "en": "1 month" },
      "durationMonths": 1,
      "priceTND": 0,                  // ← set the real price here
      "oldPriceTND": 0                // optional: shows a struck-through price and a -XX% tag
    }
  ],
  "deliveryTime": { "fr": "1 à 6 heures", "ar": "…", "en": "…" },
  "activationMethod": "own-account",  // "own-account" | "gift-card-code"
  "inStock": true,                    // false shows a "Rupture" pill and a notice
  "badge": "bestseller",              // "bestseller" | "new" | "promo" | null
  "featured": true,                   // shows on the home page
  "icon": "sparkles",                 // a key from src/components/ui/Iconify.tsx
  "accentColor": "#10A37F",           // drives the generated card art
  "priceTodo": true                   // remove once the price is real
}
```

### Setting prices

Every product currently has `"priceTND": 0`, which the site renders as **"Prix à
confirmer"** rather than a fake number, and which keeps the product out of the
`Product` JSON-LD offer. Replace the zeros with real dinar amounts and delete the
`"priceTodo": true` line.

To find every price still to set:

```bash
grep -n '"priceTodo"' src/data/products.json
```

### Putting something on promotion

Add `oldPriceTND` to a plan, higher than `priceTND`. The card then shows the old
price struck through and a `-XX%` tag, and the product joins the home page's
"Offres du moment" section automatically.

### Marking something out of stock

Set `"inStock": false`. The card shows a red "Rupture" pill, and the product page
shows a notice. The product stays listed and still links to WhatsApp.

### Adding a category

Add an entry to `src/data/categories.json` with `id`, `slug`, `icon`,
`accentColor` and the three-language `name` and `description`. It appears in the
shop tabs, the header's mega-menu and the footer with no further work.

---

## Adding a guide

1. Add an entry to `GUIDES` in **`src/data/guides.ts`** (slug, date, reading time,
   icon, accent colour, and the three-language title and excerpt).
2. Write three MDX bodies in `src/content/guides/`:
   - `<slug>.fr.mdx`
   - `<slug>.ar.mdx`
   - `<slug>.en.mdx`
3. Register them in **`src/content/guides/registry.ts`**:

```ts
import MyGuideFr from './my-guide.fr.mdx';
// …
export const GUIDE_BODIES = {
  'my-guide': { fr: MyGuideFr, ar: MyGuideAr, en: MyGuideEn },
};
```

The imports must be static — the pages are exported as HTML, so a dynamic
`import()` built from the slug cannot be resolved at build time.

Markdown maps onto the site's typography automatically; use `>` for a highlighted
note. The guide index, the sitemap and the `Article` JSON-LD all pick it up with
no further work.

---

## Editing the FAQ and the legal pages

- **FAQ** — `src/data/faq.ts`, three parallel arrays kept in the same order. The
  answers are also emitted as `FAQPage` JSON-LD.
- **Terms, refund policy, privacy policy** — `src/data/legal.ts`. Bump
  `LEGAL_UPDATED` when the wording changes; it drives the "last updated" line and
  the sitemap.

---

## Adding a language

1. Add the code to `LOCALES` and `LOCALE_META` in `src/i18n/index.ts`.
2. Copy `src/i18n/fr.json` to `src/i18n/<code>.json` and translate it — the key
   set must stay identical.
3. Add the three-language fields in `src/data/*` and `src/config.ts`.
4. Add a card in `scripts/generate-og.js` and run `npm run og`.

Routes use one shared French slug set for every language, so `/en/boutique` rather
than `/en/shop`. That keeps the language switcher able to stay on the same page,
including on product pages.

---

## Deploying to Netlify

`netlify.toml` is committed, so there is nothing to configure in the UI.

**From the dashboard**

1. **Add new site → Import an existing project**, and pick this repository.
2. Netlify reads `netlify.toml`: build command `npm run build`, publish directory
   `out`, Node 22. Leave them as they are.
3. **Deploy**.
4. **Domain management → Add a custom domain** → `elguichet.tn`, then point the
   domain's DNS at Netlify. Enable HTTPS once the domain verifies.

**From the CLI**

```bash
npm install -g netlify-cli
```

```bash
netlify deploy --build --prod
```

**After the first deploy**, set the real domain in `src/config.ts`:

```ts
export const SITE = {
  url: 'https://elguichet.tn',
  domain: 'elguichet.tn',
  ...
```

`SITE.url` drives canonical URLs, hreflang, the sitemap and Open Graph, so a wrong
value there is a wrong value in all of them.

---

## Security

`public/_headers` is served by Netlify and sets:

- a **Content-Security-Policy** with `default-src 'self'`, `object-src 'none'`,
  `frame-ancestors 'none'` and **no `'unsafe-inline'` or `'unsafe-eval'` for
  scripts**
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- a deny-by-default `Permissions-Policy`
- HSTS with `includeSubDomains; preload`
- `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy`

`style-src` keeps `'unsafe-inline'`: Emotion injects styles inline and there is no
server to mint a nonce for a static export. Scripts do not get it.

`netlify.toml` also force-404s `/design-reference/*` and `/zoneui-httrack/*`, so
the licensed design reference can never be served even if a file were committed by
accident.

**Analytics are off.** There are no trackers of any kind. To add a
privacy-friendly one, set `ANALYTICS.enabled` in `src/config.ts` **and** add its
host to `script-src` and `connect-src` in `public/_headers`, or the CSP will block
it.

### Rules the site is built around

These are enforced in the content, not just documented:

- Only **personal subscriptions on the customer's own account** and **official
  gift cards**. Never shared accounts, IPTV or licence keys.
- Product names are **plain text with neutral icons** — no brand logos and no
  brand artwork anywhere.
- **No password field exists on this site**, and the order form never asks for a
  password, a card number or an ID number. The promise is printed on the home
  page, every product page, the guides and the contact page.
- The reviews section is built but **intentionally empty**. No testimonials,
  client counts or years of experience are invented anywhere.

---

## Design reference

The look is derived from the ZoneUI demo (licence held by the owner). The mirror
itself is **not in this repository**: it is gitignored, excluded from the build
and force-404'd by Netlify. What was taken from it is written down in
`design-reference/DESIGN-SYSTEM.md`, which is committed.

No photo, illustration or compiled asset from the demo is used. Every image on the
site is generated from code: the icon set is inline SVG, the product and hero art
is drawn from each item's accent colour, and the Open Graph cards come from
`scripts/generate-og.js`.

`/design` renders the real tokens and components from the real theme, so it cannot
drift. It is `noindex` and disallowed in `robots.txt`.

---

## Project layout

```
src/
  app/
    (fr)/          French routes, served at the root
    (intl)/[locale]/   /ar and /en, the same tree
    not-found.tsx  the global 404 (exported as out/404.html)
    shell.tsx      the single <html> shell, shared by both trees
  components/      layout, ui, product, seo, mdx, providers
  content/guides/  MDX bodies + the slug → body registry
  data/            products, categories, faq, guides, legal, how-it-works
  i18n/            dictionaries, locales and the route table
  lib/             catalog, order (WhatsApp message), seo helpers
  sections/        home page sections
  theme/           palette, typography, shadows, components, RTL
  views/           one per page
public/            icons, OG cards, _headers, robots.txt, manifest
```

---

Made by Mortadha Echawech · KovaBrain

---

## The admin area

**https://elguichet.vercel.app/admin/** — no server, no database, no paid
service. [Sveltia CMS](https://sveltiacms.app) writes straight to this repo
from the browser; Vercel redeploys on every commit.

The owner-facing walkthrough, in French, is [GUIDE-ADMIN.md](GUIDE-ADMIN.md).
This section is the technical side.

| Path | What it is |
| --- | --- |
| `/admin/` | Landing page and sign-in instructions |
| `/admin/produits/` | Sveltia CMS over `content/products/*.json` |
| `/admin/stats/` | Umami dashboard, embedded from the read-only share link hardcoded in the page |
| `/admin/historique/` | Commits that touched `content/products`, diffed field by field |

### The catalogue is generated

`content/products/<slug>.json` is the source of truth — one file per product,
so each CMS save is one commit with one product's name in it.

`src/data/products.json` is **generated** from that folder by
`scripts/build-catalog.mjs` and is gitignored. It exists because the catalogue
is read from client components, where `fs` is not available. The script runs
from `prebuild`, `predev`, `pretypecheck` and `prelint`, so the file is always
there before anything reads it. Run it by hand with `npm run catalog`.

The script also validates: a missing required field, an empty `plans` array or
a duplicate slug fails the build rather than shipping a broken page.

### Sign-in

GitHub fine-grained personal access token, pasted into the CMS and kept in the
browser's local storage. Scope: **Contents: Read and write** on this repository
only. No OAuth app, no auth server, no secret in the bundle.

Anyone can *open* `/admin/` — it is a static page. Nobody can *save* without a
token that has write access to the repo, which is exactly the GitHub permission
model. There is nothing secret in the admin pages to protect.

### Analytics

Umami Cloud, free Hobby plan, EU data region: 100,000 events a month,
cookieless, so no cookie banner. Set `enabled: false` in `src/config.ts` to drop
the script from every page — nothing is emitted at all when it is off.

**Two hosts, and they are not interchangeable.** The tracker *file* is served
from `cloud.umami.is`, but the tracker *posts its data* to
`https://gateway.umami.is/api/send` — that default is baked into the script and
does not follow where the file came from. A CSP that allows only
`cloud.umami.is` in `connect-src` loads the script and silently drops every
beacon. The gateway is global and routes to the EU region from the website ID,
so an EU-region site needs no `data-host-url` override.

Two custom events, defined in `EVENTS` in `src/config.ts`:

- `commande-whatsapp` — a product's order button. Properties: `produit`,
  `formule`, `prix`. The plan label is always sent in French so one plan is one
  row in the dashboard, whichever language the visitor used.
- `contact-whatsapp` — any other WhatsApp button. Property: `source`.

Each stored property counts as one event against the Umami quota, so a click
costs 4 of the 100,000.

### Content-Security-Policy

`/admin` has its own policy; the public pages are unchanged except for the
analytics host. Set in `vercel.json` (authoritative) and mirrored in
`public/_headers` for Netlify. The two policies never overlap — a negative
lookahead in the Vercel `source` keeps exactly one CSP on every response,
because a browser intersects two CSP headers and the strict one would break
the CMS.

| Directive | Public pages | `/admin` only |
| --- | --- | --- |
| `script-src` | `+ https://cloud.umami.is` (tracker file) | `+ https://unpkg.com` (the CMS bundle), and **no** `'unsafe-inline'` |
| `connect-src` | `+ https://gateway.umami.is` | `+ api.github.com`, `*.githubusercontent.com`, `unpkg.com`, `cdn.jsdelivr.net`, `www.githubstatus.com`, `blob:`, `data:` |
| `img-src` | unchanged | `+ blob:`, `https://*.githubusercontent.com` |
| `font-src` | unchanged | `+ https://cdn.jsdelivr.net` (the CMS's own fonts) |
| `frame-src` | `'none'` | `blob:`, `https://cloud.umami.is` (the stats dashboard) |
| `media-src`, `worker-src`, `manifest-src` | unchanged | `+ blob:` |

`'unsafe-eval'` is granted nowhere. The admin pages carry no inline script at
all — every one is a file served from this origin — so `/admin` is in fact
*stricter* than the public pages on `script-src`.

`/admin/*` is also sent `X-Robots-Tag: noindex, nofollow, noarchive`, carries a
`noindex` meta tag, is `Disallow`ed in `robots.txt`, and is absent from
`sitemap.xml` (it is static output, not a Next route, so it was never in it).
