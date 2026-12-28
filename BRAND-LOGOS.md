# Brand logos

**Brand logos are shown again, and the full list of sources is in
[`docs/logo-sources.md`](docs/logo-sources.md), which `npm run art` writes.**

The history, because this changed twice. The site first showed each service's
mark, vendored from the `simple-icons` npm package. That was removed in
December 2026 at the owner's request, and replaced by a category illustration
carrying the product's name as text. In December 2026 the owner asked for real
product pictures in the style of a digital-goods store, logos included, and
this is where that landed.

How it works now. `scripts/generate-product-art.js` renders one 800x800 WebP
per product into `public/art/`:

- a **retail card** for the five products delivered as a code, with the brand
  colour, a punch slot, a "CODE NUMERIQUE" kicker and an optional region badge;
- a **brand panel** for everything else.

Both fill the frame edge to edge, flat and front-facing, and carry the product
name inside the picture, with the plan word ("Plus", "Pro") set apart in gold
where the ground is dark enough for gold to read. That is the shape a
digital-goods shop uses; the earlier version floated a small tilted tile on a
pale wash, which read as a placeholder. Each picture is written at 800x800
with a 400x400 copy beside it, and the markup lets a phone pick the small one.

Logos have two sources, both recorded per product in the credits file.

1. **The brand's own guidelines page.** The file is downloaded from there and
   kept, byte for byte, in `assets/brands/`, with its provenance and the rules
   it comes with in `assets/brands/sources.json`. Only ChatGPT qualifies so far
   (OpenAI publishes a kit at <https://openai.com/brand/>), and its rules are
   followed: the complete file, white, no crop, no recolouring, on a plain
   ground.
2. **`simple-icons`**, whose every entry carries the brand's own guidelines URL.

Nothing is taken from a reseller's site, nothing is redrawn by hand, and no
tracing is distorted or recoloured. simple-icons publishes its tracings
monochrome; they are laid in white, or in a dark tone mixed from the brand's
own colour when that colour is too light for white to stay readable. The brand
colour itself is never changed.

**23 of 58 products have a logo.** The rest were checked, brand by brand, on
28 December 2026:

- **LinkedIn** publishes a kit, and is deliberately left out: its guidelines
  say the brand "may only be used as outlined in these guidelines or with
  express written permission".
- **AWS** licenses only the "Powered by AWS" logo, and only to its own
  customers.
- **Microsoft 365, Adobe, Xbox, Canva, CapCut, Free Fire**: no public kit a
  third party may take.
- The **17 IPTV servers** have no published mark at all.

Those products get the tile with their name set large, which is what the owner
asked for in that case: no invented logo, and nothing lifted from somewhere it
should not be.

The site still **names** the services it sells, which is ordinary nominative
use and is what tells a customer what they are buying. The footer and the FAQ
say plainly that those names belong to their owners and that elGuichet speaks
for none of them.

## Payment methods

None of the six payment brands is in simple-icons — checked against the
package's 3478 icons for `d17`, `flouci`, `wafacash`, `izi`, `kashy`,
`zitouna`, `viamobile`, `tunisietelecom` and `poste`. They were never given a
logo, and under the rule above they never will be: each keeps a neutral icon
from the site's own set.

### What was checked, 22 December 2026

So nobody repeats the search:

- **simple-icons** (3478 icons): none of the six, under any of their names.
- **Wikimedia Commons and Wikipedia**: files exist for *Banque Zitouna* and
  *Tunisie Telecom*, each tagged as a registered trademark used under
  restriction, not under a free licence. They are also the parent companies'
  logos, not IZI's or Kashy's. Nothing at all for Flouci, Wafacash, IZI or
  Kashy.
- **Official merchant kits**: none published. Banque Zitouna's "Kit Marchand
  Zitoun@Pay" is an online card-payment product, not a wallet acceptance kit.
- **Brandfetch, logosandtypes and similar sites** do list some of these marks.
  They are not a licence: they republish artwork they do not own. Not used.

One lead, unconfirmed: a Tunisian fintech blog reports that the Banque Centrale
de Tunisie launched a single national mobile-payment label called **TunPay** in
May 2026. If that exists and the BCT publishes it for merchants, it would be
one badge covering every wallet. It could not be confirmed from a second
source, so nothing has been done with it.
