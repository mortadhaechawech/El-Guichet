# Brand logos

The shop shows each service's own logo where the service's owner allows it, and
the generated illustration where it does not. This file records which is which
and why, with the sentence that decided each one. Checked 21 December 2026.

**Nothing here is legal advice.** It is a record of what each owner publishes,
so the decision can be re-examined rather than taken on trust.

## How a logo gets onto the site

1. `scripts/build-brands.mjs` holds `MAP`: product slug → simple-icons export.
   A brand is in `MAP` only if simple-icons carries it **and** its owner's
   published rules do not forbid a third party showing it.
2. `npm run brands` writes `public/brands/<slug>.svg` and `src/data/brands.json`.
3. A product opts in with `"brandLogo": true` in `content/products/<slug>.json`.
4. `brandFor()` in `src/lib/catalog.ts` resolves it at render time.

A product that sets `brandLogo` with nothing vendored for it **fails the
build**. That is deliberate: it turns "someone added a logo" into a question
about permission rather than a typo to paper over.

### Why simple-icons

Its SVGs are CC0 and the glyphs are the brands' own artwork, not redrawn — the
user's instruction was explicitly "jamais un logo redessiné ou déformé". CC0
covers the **file**; it grants no trademark rights, which is why each brand was
still checked separately.

### Why they are vendored, not hotlinked

The files are committed under `public/brands/`. No visitor's browser talks to a
third party for a logo, the CSP stays `img-src 'self'`, and a logo cannot change
or disappear under us.

### How they are displayed

- At the brand's own colour, baked into the SVG at generation time — the logos
  are rendered through `<img>`, where `currentColor` does not resolve.
- On a plain white tile in both light and dark mode. These marks are specified
  for light backgrounds, and a dark tile would swallow the black ones.
- Never stretched: `object-fit: contain`, and the glyph never exceeds 56% of the
  tile, so the clear space on every side is wider than the marks' own published
  minimums.
- Never recoloured, outlined, rotated or combined with other elements.

## Shown (12 of 23 products, 11 logos)

| Product | Brand | Colour |
| --- | --- | --- |
| `claude-pro` | Claude | `#D97757` |
| `google-ai-pro` | Google Gemini | `#8E75B2` |
| `spotify-premium` | Spotify | `#1ED760` |
| `youtube-premium` | YouTube | `#FF0000` |
| `netflix` | Netflix | `#E50914` |
| `coursera-plus` | Coursera | `#0056D2` |
| `udemy-cours` | Udemy | `#A435F0` |
| `github-copilot` | GitHub Copilot | `#000000` |
| `carte-google-play`, `compte-developpeur-google-play` | Google Play | `#414141` |
| `psn` | PlayStation | `#0070D1` |
| `steam-wallet` | Steam | `#000000` |

### Netflix, specifically

Netflix publishes rules at `brand.netflix.com/en/terms/` and they are followed
here:

> The Symbol should appear in our brand standard Red … **Netflix Red … HEX
> E50914**

> The clear space around the N Symbol is the width of one leg of the N.

The colour is pinned in `COLOUR_RULES` so an upstream simple-icons change cannot
silently repaint it. Note that Netflix gates its own asset downloads behind an
account request, so the glyph here is simple-icons' CC0 one. If you want to be
stricter than this, request a brand account and swap the file, or drop the logo.

## Not shown (11 products) — and why

These keep the generated illustration. Nine of them are **not in simple-icons at
all**, which is on its own enough under the rule we are working to.

| Product | Reason |
| --- | --- |
| `carte-apple`, `apple-developer-program` | **Apple forbids it.** "You may not use the Apple Logo or any other Apple-owned graphic symbol, logo, or icon on or in connection with web sites … except pursuant to an express written trademark license from Apple." Also: "Only Apple and its authorized resellers and licensees may use the Apple Logo in advertising." |
| `chatgpt-plus` | **OpenAI forbids it**, and it is not in simple-icons. "Don't use the logo without permission or outside OpenAI's terms." |
| `linkedin-premium` | **LinkedIn forbids it**, and it is not in simple-icons. "LinkedIn does not allow anyone to use the LinkedIn Logo, unless they already have an existing relationship with LinkedIn and a Brand or Trademark License." |
| `xbox` | **Microsoft forbids it**, and it is not in simple-icons. "our logos, app and product icons, illustrations, photographs, videos, and designs can never be used without an express license." |
| `paiement-cloud-hebergement-domaine` | **AWS requires plain text**, and it is not in simple-icons. "Any such use should be in plain text only (no logos)." The product is a generic cloud/hosting/domain payment anyway, not one brand. |
| `canva-pro` | Not in simple-icons. Canva's media kit and trademark pages both answered 403, so its rules could not be read. Absent from the source is enough; not shown. |
| `chatgpt-go` | Same as `chatgpt-plus`: **OpenAI forbids it**, and it is not in simple-icons. |
| `microsoft-365` | Same as `xbox`: **Microsoft forbids it**, and it is not in simple-icons — which lists Microsoft among the brands it will not accept. |
| `free-fire-diamants` | Not in simple-icons, under either "Free Fire" or "Garena". Absent from the source is enough; not shown. |
| `supergrok` | Not in simple-icons. `x.ai` answered 403, so xAI's rules could not be read. Absent from the source is enough; not shown. |

simple-icons' own `CONTRIBUTING.md` lists a "Forbidden Brands" set it will not
accept, naming **Amazon / AWS** and **Microsoft** — "including, but not limited
to: C#, LinkedIn, Playwright, Visual Studio" — because those owners are
"excessively protective with their brands". That matches what their own pages
say, above.

### Two open items

- **Canva** and **xAI/Grok** are excluded because their brand pages could not be
  read (HTTP 403), not because they were found to forbid it. If you want their
  logos, read their trademark pages from an ordinary browser first.
- Apple's guidelines also restrict the **word mark**, not only the logo: an
  Apple trademark may not be used "as or as part of a company name, trade name,
  product name, or service name except as specifically noted". The product names
  "Carte cadeau Apple" and "Apple Developer Program" describe what is being
  bought, which is the ordinary way to say it, but it is worth knowing that
  Apple's published position is stricter than that.

## Re-checking

Brands change their minds. `npm run brands` regenerates the files from whatever
simple-icons currently ships; it does **not** re-read anyone's trademark page.
When simple-icons is upgraded, skim its release notes for removals — a brand
that asked to be removed from simple-icons is a brand that should come off this
site too.

## Payment methods

None of the six payment brands is in simple-icons — checked against the
package's 3478 icons for `d17`, `flouci`, `wafacash`, `izi`, `kashy`,
`zitouna`, `viamobile`, `tunisietelecom` and `poste`. All six therefore keep a
neutral icon from the site's own set, under the rule the products follow: a
logo comes from a clean, freely licensed source or it is not used. Copying the
artwork from each company's own site would be reusing their file without a
licence, which is what that rule exists to prevent.

| Method | Icon shown | Why no logo |
| --- | --- | --- |
| D17 (La Poste) | `phone` | Not in simple-icons. |
| Flouci | `wallet` | Not in simple-icons. |
| Virement bancaire | `bank` | Generic, no brand involved. |
| Wafacash | `cash` | Not in simple-icons. |
| IZI (Zitouna Paiement) | `wallet` | Not in simple-icons, under either name. |
| Kashy (Tunisie Telecom) | `phone` | Not in simple-icons, under either name. |

### What was checked, 22 December 2026

So nobody repeats the search:

- **simple-icons** (3478 icons): none of the six, under any of their names —
  `d17`, `flouci`, `wafacash`, `izi`, `kashy`, `zitouna`, `viamobile`,
  `tunisietelecom`, `poste`.
- **Wikimedia Commons and Wikipedia**: files exist for *Banque Zitouna* and
  *Tunisie Telecom*, each tagged as a registered trademark used under
  restriction, not under a free licence. They are also the parent companies'
  logos, not IZI's or Kashy's, so they would be the wrong mark even if the
  licence allowed it. Nothing at all for Flouci, Wafacash, IZI or Kashy.
- **Official merchant kits**: none published. Banque Zitouna's "Kit Marchand
  Zitoun@Pay" is an online card-payment product for merchant websites, not a
  wallet acceptance kit with brand assets.
- **Brandfetch, logosandtypes and similar sites** do list some of these marks.
  They are not a licence: they republish artwork they do not own, and taking a
  file from them is the same act as taking it from the company's own site,
  with an extra step. Not used.

One lead, unconfirmed: a Tunisian fintech blog reports that the Banque Centrale
de Tunisie launched a single national mobile-payment label called **TunPay** in
May 2026. If that exists and the BCT publishes it for merchants, it would be
one badge covering every wallet, and the right thing to show. It could not be
confirmed from a second source, so nothing has been done with it.

The clean route for any of these remains written permission from the company,
or a file they publish under a licence that allows it — not a copy from a
website.
