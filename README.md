# elGuichet

The storefront for **elguichet.com** — a Tunisian service that pays for international
subscriptions and gift cards on your behalf, in Tunisian dinars.

No database, no user accounts, no online payment. Every order is placed through
WhatsApp. Every public page is prerendered to HTML at build time and served from
the CDN.

- **Stack** — Next.js 15 (App Router), TypeScript, MUI v7, framer-motion, MDX
- **Languages** — French (default, no URL prefix), Arabic (full RTL), English
- **Deploy target** — **Cloudflare Workers**, live at **https://elguichet.com**
  (`www` redirects to the apex in one 301). Vercel is kept as the fallback.

### Two build targets, one branch

`npm run build` builds for **Vercel**: five `/api/*` route handlers and the
middleware, the shape the site ran in until the Cloudflare cutover.

`npm run cf:build` builds for **Cloudflare**: a pure static export, plus a small
Worker in `worker/`. Public pages are served by Cloudflare's static-asset layer,
which **does not start the Worker at all** — measured: 200 requests to public
pages, zero invocations. Only `/api/*`, `/admin*` and the Search Console file
reach the Worker, where CPU runs at a P99 of about 1.8 ms against a 10 ms limit.

The admin sign-in needs **one secret held off the browser** — the GitHub App
client secret — so something must run code. On Vercel that is the five route
handlers; on Cloudflare it is `worker/index.ts`, which **imports**
`src/lib/adminSession.ts` rather than reimplementing it, so the two targets
cannot drift on how a session cookie is sealed or read.

`output: 'export'` is a hard error on a route handler declaring
`dynamic = 'force-dynamic'`, and all five are. So `scripts/build-export.mjs`
moves `src/app/api` aside for the duration of the export build and puts it back
in a `finally`. An earlier attempt renamed them to `route.srv.ts` and switched
`pageExtensions` instead; that kept them out of the export but stopped Next
emitting `route_client-reference-manifest.js` beside each one. `next build` still
exited 0, so a local build looked fine — and every Vercel deployment failed in
its own *Traced Next.js server files* step. Hence the move.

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
| Payment details (D17, Flouci, bank, Wafacash) | **/admin/paiements** | Moved out of config — see below |
| Social links | `SOCIAL` | Leave a value as `null` to hide that icon |
| Support email | `CONTACT.email` | `null` shows "WhatsApp only" instead |
| Prices | **/admin** or `content/products/*.json` | Set for 19 of 20 products |
| Logo | `src/components/ui/Logo.tsx` | Currently a text wordmark |

> **Nothing in `src/config.ts` is secret.** It is compiled into a public static
> site, so never put a password, an API key or a card number in it.

### Changing the payment methods

They are **not** in `src/config.ts` any more. They live in
`content/payment-methods.json` and are edited from **/admin/paiements**: a
switch per method, the display order, and the FR/AR/EN texts including the
account details.

Hiding a method removes it from the whole site in one move — the payment page,
the home page, the order form, the WhatsApp message, the guides, the page
titles and descriptions, the structured data and the social sharing image.
Nothing special is needed for any of those: every one of them is built from the
active list. Three mechanisms do it:

| Where | How |
| --- | --- |
| Interface text, titles, descriptions, FAQ, legal | A `{paiements}` placeholder, filled in by `withMethods()` in `src/lib/payments.ts` |
| Guide articles | `<Paiements />` for the list, `<SiPaiement id="…">` for a whole section |
| Social sharing images | `scripts/generate-og.js` reads the active list |

`<SiPaiement>` blocks are removed at **compile time** by
`scripts/remark-payments.mjs`, not hidden at render. That matters: the guide
body renders inside a client component, so a block that merely returns `null`
would still have its text serialised into the page source, where a reader and a
crawler could both find the name of a method you had just hidden.

The four methods are never deleted, only hidden, and the build refuses to
publish a file with none of them active — a storefront that takes orders with
no way to pay is worse than a failed build.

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

## Deploying

Production is **Cloudflare Workers**. The Worker `elguichet` is connected to
this repository through Workers Builds; a push to `main` redeploys it.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run cf:build` |
| Deploy command | `npx wrangler deploy --env production` |
| Build variables | **none** |

The absence of `NEXT_PUBLIC_EG_SITE_URL` is what makes a build the production
one: that variable carries the test deployment's `noindex`, its canonical host
and IndexNow's silence. `scripts/check-deploy-target.mjs` fails any build of a
branch other than `main` that lacks it, so a test build cannot pass itself off
as production.

A second Worker, `elguichet-test`, builds any branch with that variable set and
serves it at `elguichet-test.elguichet-store.workers.dev`, noindex throughout.
Both come from one `wrangler.jsonc`; only the name differs, under
`env.production`.

**Vercel is kept as the fallback** for the first 7 days after the cutover
(2026-12-29). `elguichet.com` must stay declared in the Vercel project for that
whole period: while it is, rolling back is a DNS record change inside Cloudflare
— apex `A 216.198.79.1`, `www CNAME cname.vercel-dns.com`, both **DNS only (grey
cloud)** — and takes minutes. Do not remove the domain or delete the project.

### Where the response headers live

| File | Read by | Covers |
| --- | --- | --- |
| `public/_headers` | Cloudflare's asset layer | every public page |
| `applySecurity()` in `worker/index.ts` | the Worker | `/admin*` and `/api/*` |
| `vercel.json` | Vercel only | everything, while the fallback lasts |

All three must stay in step while Vercel is the fallback. **Cloudflare reads
neither `vercel.json` nor `next.config.mjs`**, and the asset layer never runs
Next at all — which is how the cutover briefly served elguichet.com with no
Content-Security-Policy, no HSTS and no Permissions-Policy. `/admin` and `/api`
are deliberately absent from `_headers`: the admin CSP differs from the public
one, and two `Content-Security-Policy` headers on one response are enforced as
their intersection, which would block the admin's `blob:` image previews.

`_redirects` writes each rule **twice**, bare and with a trailing slash. The site
sets `trailingSlash: true`, so the slashed form is the canonical one; Cloudflare
matches `_redirects` on the exact path, so a bare-only rule leaves the slashed
path falling through to the 404 page.

Four secrets must be set on **each** Worker (*Settings → Variables and
Secrets*, type **Secret**) and, while the fallback lasts, in the Vercel project
too. Without them the admin sign-in reports what is missing rather than failing
at GitHub. The two Workers must **not** share `ADMIN_SESSION_SECRET`: it is the
key that seals the admin cookie, so a cookie forged on the test domain would
otherwise open production.

| Name | Value |
| --- | --- |
| `GITHUB_OAUTH_CLIENT_ID` | Client ID of the *elGuichet Admin* GitHub App |
| `GITHUB_OAUTH_CLIENT_SECRET` | A client secret generated on that App |
| `ADMIN_SESSION_SECRET` | Random string, 32 characters or more — the AES key for the session cookie |
| `ADMIN_GITHUB_LOGIN` | `mortadhaechawech` (comma-separated list for more than one) |

`GITHUB_OAUTH_HOST` and `GITHUB_API_HOST` also exist. They are for pointing the
flow at a stand-in GitHub in tests. Do not set them in production.

`netlify.toml` is a leftover and is not a deploy path. `public/_headers`,
however, **is** now authoritative for every public page — see the table above.
It is generated by `scripts/build-headers.mjs`; do not edit it by hand.

**For a custom domain**, change one line in `src/config.ts`:

```ts
export const SITE_URL = 'https://elguichet.com';
```

Everything that names the site absolutely derives from it: canonical URLs,
hreflang, `sitemap.xml`, `robots.txt`, Open Graph cards and every `url` in the
structured data. No other file hard-codes a domain.

Point the domain at the Vercel project first and wait for the certificate, then
change the line. A canonical that names a domain which does not resolve is
worse than none at all — it tells Google the real page is a duplicate of a page
it cannot fetch, so nothing gets indexed.

See **[SEO.md](SEO.md)** for how search is wired, the Search Console steps, and
what still needs doing.

---



### Les dates du sitemap

`src/data/lastmod.json` dit quand le contenu de chaque page a changé pour de
bon. Il est **généré puis commité**, par `scripts/build-lastmod.mjs`, à partir
du dernier commit git qui a touché le fichier derrière la page.

Pourquoi commité plutôt que calculé au build : Vercel construit depuis un clone
superficiel, où `git log` ne voit qu'un commit et répond « aujourd'hui » pour
tout. Le premier déploiement a daté 156 URL du jour du build — le mensonge même
que ce fichier existe pour éviter, et que Google sanctionne en ignorant le
`lastmod` du site entier. Le script détecte ce cas et garde le fichier commité.

Conséquence pratique : quand vous enregistrez une fiche depuis `/admin`, sa
date ne bouge pas toute seule. Pour rafraîchir les dates, lancez
`npm run catalog` sur un clone complet et commitez `src/data/lastmod.json`.
Les pages TV & IPTV en sont volontairement absentes.

### IndexNow

Signale à Bing et Yandex les pages à explorer, sans attendre leur passage.

La clé vit dans `content/indexnow-key.txt`. **Ce n'est pas un secret** : IndexNow
prouve la propriété du site en servant la clé à une URL qui porte son nom, donc
elle est publique par construction et reste dans le dépôt plutôt que dans une
variable d'environnement. `scripts/build-indexnow.mjs`, lancé par
`npm run catalog`, écrit `public/<clé>.txt`. Pour changer de clé, modifiez
`content/indexnow-key.txt` : l'ancien fichier est retiré au build suivant.

`scripts/build-indexnow.mjs` ne supprime que les fichiers `public/*.txt` dont le
contenu est exactement leur propre nom — c'est toute la convention IndexNow, et
c'est assez précis pour ne jamais toucher à
`public/google328d8f709c4ea42b.html`, qui ne doit jamais disparaître.

`scripts/indexnow-ping.mjs` tourne en `postbuild` chez Vercel, et il est appelé
explicitement à la fin de `cf:build` chez Cloudflare — `build-export.mjs`
invoquant `next build` directement, `postbuild` ne se déclencherait pas.
Il sort immédiatement si `VERCEL_ENV` n'est pas `production` : annoncer
elguichet.com depuis une préversion serait faux.

Il **ne fait jamais échouer le build**. Panne réseau, clé refusée, sitemap
absent : tout est journalisé et le code de sortie reste 0. Une page non indexée
est un petit problème, un déploiement bloqué par un ping en est un gros.

La liste d'URL est lue dans le sitemap que Next vient de prérendre
(`.next/server/app/sitemap.xml.body`), pas reconstruite depuis le catalogue :
c'est littéralement ce que le site s'apprête à servir, donc les deux ne peuvent
pas diverger, et `/admin` en est absent par construction.

Toutes les pages du sitemap sont soumises, **TV & IPTV comprise**. La règle qui
tient ces pages à l'écart du travail SEO porte sur le fait de ne pas les
rédiger ni les mailler ; donner leurs URL existantes à Bing est un autre geste,
et il a été demandé.

Pour voir ce qui serait envoyé sans rien envoyer :

```bash
VERCEL_ENV=production INDEXNOW_DRY_RUN=1 node scripts/indexnow-ping.mjs
```

### security.txt

`public/.well-known/security.txt` est **généré** par `scripts/build-security-txt.mjs`,
lancé dans `npm run catalog`. Ne le modifiez pas à la main : le domaine vient de
`SITE_URL` et la date d'expiration est recalculée à chaque build, un an plus tard.
RFC 9116 impose cette date, et un fichier périmé vaut moins que pas de fichier.

Il sert deux choses : donner un point de contact à qui trouverait une faille, et
peser, modestement, du bon côté quand un filtre juge la réputation d'un domaine
jeune. Voir `docs/faux-positif-antivirus.md` si un antivirus bloque le site.

## Search

Titles, descriptions and the keyword research behind them are in
**[SEO.md](SEO.md)**; the live list of every page with its title and
description is in **[INVENTAIRE-PAGES.md](INVENTAIRE-PAGES.md)**.

In short:

- `src/data/seo.ts` — 111 hand-written titles and descriptions, fr/ar/en.
- `src/app/robots.ts`, `src/app/(fr)/sitemap.ts` — both generated from `SITE_URL`.
- `src/components/seo/JsonLd.tsx` — Organization, WebSite + SearchAction,
  BreadcrumbList, ItemList, Product + Offer (only when a real price exists),
  FAQPage, Article.
- `npm run og` — regenerates the Open Graph cards, one per product and category.
- Six real category pages under `/boutique/categorie/<slug>/`.

## Security

`vercel.json` sets, on every response:

- a **Content-Security-Policy** with `default-src 'self'`, `object-src 'none'`,
  `frame-ancestors 'none'` and **no `'unsafe-eval'` anywhere** (see the CSP
  section below for why `script-src` does carry `'unsafe-inline'`)
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- a deny-by-default `Permissions-Policy`
- HSTS with `includeSubDomains; preload`
- `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy`

`style-src` keeps `'unsafe-inline'`: Emotion injects styles inline and there is no
server to mint a nonce for a static export. Scripts do not get it.

`design-reference/` is gitignored and excluded from the build output tracing, so
the licensed ZoneUI reference is never deployed.

**Analytics**: Umami Cloud, cookieless, on the public pages only — see the
Analytics section. Set `ANALYTICS.enabled: false` in `src/config.ts` to drop the
script from every page. Adding a different one means adding its host to
`script-src` **and** `connect-src` in `vercel.json`, or the CSP blocks it.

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

**https://elguichet.com/admin/** — no server, no database, no paid
service, and no third-party CMS. It is part of this Next.js app: the same
theme, the same components, the same `ProductCard`, prerendered like every
other page. Writes go to this repo through the GitHub contents API, and Vercel
redeploys on every commit.

The owner-facing walkthrough, in French, is [GUIDE-ADMIN.md](GUIDE-ADMIN.md),
and the same guide is rendered inside the app at `/admin/guide/`.
This section is the technical side.

| Path | What it is |
| --- | --- |
| `/admin/` | Dashboard: KPI cards (products, hidden, without a price, last change), sign-in, shortcuts |
| `/admin/produits/` | Product list and the create/edit form, with a live storefront preview |
| `/admin/stats/` | Umami dashboard, embedded from the read-only share link hardcoded in the page |
| `/admin/historique/` | Commits that touched `content/products`, diffed field by field. Needs a session |
| `/admin/guide/` | The French guide, in the app |

### How it is wired

`src/app/(admin)/admin/` is a **third root layout**, next to `(fr)` and
`(intl)/[locale]`. It renders its own `<html lang="fr">`, so the admin gets the
theme and the light/dark toggle but **not** the public header, footer,
language switcher, Umami tracker or `Organization` JSON-LD.

| File | Role |
| --- | --- |
| `src/lib/adminSession.ts` | Session sealing (AES-256-GCM), CSRF `state`, cookie options, and `readConfig()` which reports what is missing instead of throwing |
| `src/app/api/auth/*` | `login`, `callback`, `session`, `logout` |
| `src/app/api/gh/[...path]/route.ts` | The allow-listed GitHub proxy |
| `src/lib/github.ts` | The client: `listProducts`, `saveProduct`, `deleteProduct`, `uploadImage`, `lastCatalogueChange`, French error messages for 401/403/404/409/422, and `ghUrl()` which routes every call through the proxy |
| `src/components/admin/AdminAuth.tsx` | Sign-in context — `checking` / `anonymous` / `signed-in` / `rejected`, plus `canWrite`, `method`, `expiresAt`, `oauthReady` |
| `src/components/admin/AdminLayout.tsx` | Sidebar (permanent from `md`, drawer below), top bar with the logo and the `ADMIN` chip |
| `src/components/admin/useCatalogue.ts` | Loads the catalogue from GitHub when signed in, from the bundled snapshot when not |
| `src/components/admin/productForm.ts` | Draft model, `slugify`, blocking `validate()`, non-blocking `hints()` |
| `src/components/admin/ProductList.tsx` | Search, category filter, visibility filter |
| `src/components/admin/ProductEditor.tsx` | The form, the image upload, and the live `<ProductCard>` preview |

`/admin/produits/` is **one route**, not a dynamic `[slug]` one. Pages are
prerendered at build time, so a freshly created product would have no page
until the next deploy; the list and the form are modes of the same page,
deep-linked with
`?p=<slug>`, `?nouveau=1` and `?v=<filter>` through `history.replaceState`.

`serialize()` in `src/lib/github.ts` writes a **fixed key order**, so a save
produces a diff with only the lines you actually changed — which is what keeps
`/admin/historique/` readable. Verified: loading all 20 products and saving
them back with no edit is byte-identical, 20 out of 20.

### The catalogue is generated

`content/products/<slug>.json` is the source of truth — one file per product,
so each save is one commit with one product's name in it.

`src/data/products.json` is **generated** from that folder by
`scripts/build-catalog.mjs` and is gitignored. It exists because the catalogue
is read from client components, where `fs` is not available. The script runs
from `prebuild`, `predev`, `pretypecheck` and `prelint`, so the file is always
there before anything reads it. Run it by hand with `npm run catalog`.

The script also validates: a missing required field, an empty `plans` array or
a duplicate slug fails the build rather than shipping a broken page.

`priceTodo` is **derived** by that script from the plans, so it is not stored
in the source files. It used to be, which made every admin save produce a
spurious deletion line in the diff.

### Images

`/admin/produits/` uploads to `public/uploads/<slug>-<timestamp>.<ext>`,
PNG / JPEG / WebP only, 2 MB max. SVG is refused on purpose: an SVG can carry
script. `ProductArt` renders `product.image` when it is set, on the same
tinted wash it uses for the icon, and falls back to the icon when it is empty —
so an upload shows on the storefront card and the product page.

The upload lands in the repo, so it is only visible on the live site after the
redeploy. Until then the editor shows it from a local `blob:` URL, which is why
the admin CSP allows `blob:` in `img-src`.

### Sign-in

**One button: *Se connecter avec GitHub*.** The owner never handles a token.

A **GitHub App** (`elGuichet Admin`) installed on this repository only, with
`Contents: Read and write`, used in its *user-to-server* OAuth flow. Chosen over
a classic OAuth App because an OAuth App's smallest useful scope is `repo` —
read-write on **every** repository the user can reach. The App's token is capped
by the App's own permissions and by the single repository it is installed on,
for the same amount of code.

| Route | What it does |
| --- | --- |
| `GET /api/auth/login/` | Mints a random `state`, drops it in an HttpOnly cookie scoped to `/api/auth`, redirects to GitHub |
| `GET /api/auth/callback/` | Compares `state` with `timingSafeEqual`, exchanges the code, reads `/user`, checks the login against `ADMIN_GITHUB_LOGIN`, seals the session |
| `GET /api/auth/session/` | `{signedIn, configured, login, expiresAt}` — **never the token** |
| `POST /api/auth/logout/` | Clears both cookies. POST only: a GET would let any page log the owner out with an `<img>` tag |
| `/api/gh/[...path]` | Server-side GitHub proxy |

The session is an **AES-256-GCM sealed cookie**: `iv(12) | tag(16) | ciphertext`,
base64url, key = `sha256(ADMIN_SESSION_SECRET)`, HttpOnly + Secure + SameSite=Lax,
8 hours. It carries the GitHub token, so the browser never sees one: JavaScript
cannot read the cookie, and nothing lands in `localStorage`. The expiry is inside
the sealed payload as well as on the cookie, so a replayed cookie is rejected.

**The proxy is an allow-list, not a tunnel.** `/api/gh/<path>` unseals the
session, adds the `Authorization` header server-side, and forwards only:

```
repos/mortadhaechawech/El-Guichet
repos/mortadhaechawech/El-Guichet/contents/*
repos/mortadhaechawech/El-Guichet/commits
repos/mortadhaechawech/El-Guichet/commits/<40 hex>
```

`user` was on that list while the token fallback existed; the callback reads
`/user` server-side, so nothing in the browser needs it.

`GET`, `PUT` and `DELETE` only. Anything else is 405; any other path is 403; no
session is 401. The path is taken from the URL segments and never from the query
string, so a query cannot smuggle a different repository in. Verified:
`/api/gh/user/repos/` → 403, `/api/gh/repos/torvalds/linux/` → 403, `POST` → 405,
no cookie → 401.

**There is no token path any more.** The personal-access-token sign-in was
removed once the button was confirmed in production, and with it the admin's
right to talk to anything but its own origin: `connect-src 'self'`. Nothing in
the admin bundle can reach `api.github.com`, whatever it is asked to do.

The trade is that **signed out, the admin can make no GitHub call at all** — the
proxy answers 401 — so no code path may call `src/lib/github.ts` before
`status === 'signed-in'`. Two places depend on this: `useCatalogue` serves the
snapshot compiled into the page, and `/admin/historique/` says to sign in rather
than painting an error. Getting this wrong is not a silent degradation; it is a
401 on screen.

Anyone can *open* `/admin/` — signed out it shows the catalogue from the bundled
snapshot, read-only. Saving needs a session whose login is on the allow-list
**and** an App installation with write access: two independent gates. There is
nothing secret in the admin pages themselves.

Signed out, the admin deliberately makes **no** per-product GitHub calls:
GitHub allows 60 unauthenticated requests an hour per IP, and a 21-request
catalogue load would spend that in three refreshes. `/admin/historique/`
likewise fetches the commit list but not the per-commit diffs until you sign
in.

### Analytics

Umami Cloud, free Hobby plan, EU data region: 100,000 events a month,
cookieless, so no cookie banner. Set `enabled: false` in `src/config.ts` to drop
the script from every page — nothing is emitted at all when it is off.

**The domain lives in Umami, not in this repo.** Nothing here names the site's
own host: the tag carries only `websiteId`, and there is no `data-domains`
attribute, so the code needs no change when the site moves. The address is
recorded once in Umami Cloud, under *Settings -> Websites -> elGuichet ->
Edit -> Domain*, and it was set to `elguichet.vercel.app`. After the move to
`elguichet.com` it has to be changed there, by hand, or the dashboard keeps
reporting under the old name.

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

`/admin` has its own policy; the public pages carry the stricter one. Set in
`vercel.json` (authoritative) and mirrored in `public/_headers` for Netlify.
The two never overlap — a negative lookahead in the public `source`
(`/:path((?!admin$|admin/).*)`) keeps exactly one CSP on every response,
because a browser intersects two CSP headers and the stricter one wins.

Three blocks are needed, not two: `/admin` and `/admin/(.*)` are separate
sources because a path-to-regexp `source` of `/admin/:path*` does **not** match
a trailing slash, and this site serves every URL with one — which once left the
live `/admin/` with no CSP and no `X-Robots-Tag` at all.

Starting from the public policy, the admin **tightens** two directives and
relaxes two:

| Directive | Public pages | `/admin` | Why |
| --- | --- | --- | --- |
| `script-src` | `'self' 'unsafe-inline' https://cloud.umami.is` | `'self' 'unsafe-inline'` | **Tighter**: the tracker is not loaded in the admin |
| `connect-src` | `'self' https://gateway.umami.is` | `'self'` | **Tighter**: the admin talks to its own origin and nothing else |
| `img-src` | `'self' data:` | `'self' data: blob:` | Previewing an upload before the redeploy |
| `frame-src` | `'none'` | `https://cloud.umami.is` | The embedded stats dashboard |

Everything else is byte-identical: `default-src 'self'`, `base-uri 'self'`,
`object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`,
`style-src 'self' 'unsafe-inline'`, `font-src 'self'`, `manifest-src 'self'`,
`media-src 'none'`, `worker-src 'self'`, `upgrade-insecure-requests`.
`'unsafe-eval'` is granted nowhere.

`'unsafe-inline'` in `script-src` is not optional: Next.js streams its
hydration payload through inline `<script>` tags, around eighteen per page.
Without it the whole site — public pages included — renders and then does
nothing.

The previous Sveltia-based admin needed `unpkg.com` (the CMS bundle),
`cdn.jsdelivr.net` (its fonts), `raw.githubusercontent.com`,
`*.githubusercontent.com`, `www.githubstatus.com`, `blob:` and `data:` in
`connect-src`, and `blob:` in `frame-src`, `manifest-src`, `media-src` and
`worker-src`. **All of that is gone** — the admin is first-party code now, so
the only third-party origins left are `api.github.com` and the stats iframe.

`/admin` and `/admin/*` are also sent `X-Robots-Tag: noindex, nofollow,
noarchive`, carry a `noindex, nofollow, nocache` meta tag from the route
group's `metadata.robots`, are `Disallow`ed in `robots.txt`, and are absent
from `sitemap.xml` (it enumerates explicit public paths, so they were never
in it).
