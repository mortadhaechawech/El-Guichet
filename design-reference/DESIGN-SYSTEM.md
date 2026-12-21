# elGuichet design system

Distilled from the ZoneUI demo (e-learning variant) HTTrack mirror held in
`design-reference/zoneui-httrack/`. The mirror itself is **not committed and
never deployed** (see `.gitignore` and `netlify.toml`). This file is the
committed, durable record of the design decisions, so the look can be rebuilt
without the compiled reference.

Everything below was measured from the reference with computed styles, not
guessed. It is re-expressed as a clean MUI v7 theme in `src/theme/`; no compiled
HTML, CSS or JS from the reference is used in the app, and none of the demo's
photography or illustrations is reused.

## 1. Color palette

Semantic ramps, each `lighter / light / main / dark / darker`:

| Role | lighter | light | main | dark | darker |
|---|---|---|---|---|---|
| primary | `#FEE9D1` | `#FDAB76` | `#FA541C` | `#B3200E` | `#770508` |
| secondary | `#EFD6FF` | `#C684FF` | `#8E33FF` | `#5119B7` | `#27097A` |
| info | `#CAFDF5` | `#61F3F3` | `#00B8D9` | `#006C9C` | `#003768` |
| success | `#D3FCD2` | `#77ED8B` | `#22C55E` | `#118D57` | `#065E49` |
| warning | `#FFF5CC` | `#FFD666` | `#FFAB00` | `#B76E00` | `#7A4100` |
| error | `#FFE9D5` | `#FFAC82` | `#FF5630` | `#B71D18` | `#7A0916` |

Contrast text: white on primary/secondary/info/success/error, `#1C252E` on warning.

Grey ramp:

`50 #FCFDFD` · `100 #F9FAFB` · `200 #F4F6F8` · `300 #DFE3E8` · `400 #C4CDD5`
· `500 #919EAB` · `600 #637381` · `700 #454F5B` · `800 #1C252E` · `900 #141A21`

Mode-dependent:

| Token | light | dark |
|---|---|---|
| `background.default` | `#FFFFFF` | `#141A21` |
| `background.paper` | `#FFFFFF` | `#1C252E` |
| `background.neutral` | `#F4F6F8` | `#28323D` |
| `text.primary` | `#1C252E` | `#FFFFFF` |
| `text.secondary` | `#637381` | `#919EAB` |
| `text.disabled` | `#919EAB` | `#637381` |
| `divider` | `rgba(145 158 171 / 0.20)` | same |
| `action.hover` | `rgba(145 158 171 / 0.08)` | same |
| `action.selected` | `rgba(145 158 171 / 0.16)` | same |
| `action.disabledBackground` | `rgba(145 158 171 / 0.24)` | same |

Every color also exposes a `…Channel` variable (`250 84 28`) so translucent
surfaces can be written as `rgba(var(--…Channel) / 0.16)`. MUI v7's
`cssVariables: { colorSchemeSelector: 'data-color-scheme' }` generates these.

## 2. Typography

Two families:

* **Barlow** — h1, h2, h3. Display weight 800 (h1/h2), 700 (h3).
* **DM Sans** — h4…h6, body, buttons, captions, overline.

Both are loaded with `next/font/google` (self-hosted, `display: swap`), so no
external font request is made at runtime and the CSP needs no font host.

| Variant | weight | size (mobile → desktop) | line-height |
|---|---|---|---|
| h1 | 800 | 40px → 64px | 1.25 |
| h2 | 800 | 32px → 48px | 1.33 |
| h3 | 700 | 24px → 32px | 1.5 |
| h4 | 700 | 20px → 24px | 1.5 |
| h5 | 700 | 18px → 20px | 1.5 |
| h6 | 600 | 17px → 18px | 1.56 |
| subtitle1 | 600 | 16px | 1.5 |
| subtitle2 | 600 | 14px | 1.57 |
| body1 | 400 | 16px | 1.5 |
| body2 | 400 | 14px | 1.57 |
| caption | 400 | 12px | 1.5 |
| overline | 700 | 12px, uppercase | 1.5 |
| button | 700 | 14px, no uppercase | 1.71 |

Arabic swaps both families for **Noto Sans Arabic** at the same weights, so the
RTL build keeps the same rhythm.

## 3. Spacing, shape, layout

* Spacing unit **8px**; sections use `py: { xs: 10, md: 15 }` (80 / 120px).
* `shape.borderRadius: 8`. Cards **16px**, pills `999px`, inputs **8px**.
* Container `maxWidth="lg"` (1200px), horizontal padding 24px (16px on xs).
* Header **72px** desktop / **64px** mobile, sticky, `backdrop-filter: blur(8px)`
  over `rgba(background.default / 0.8)` once scrolled.

## 4. Shadows

MUI's 25-step elevation ramp is kept, plus a `customShadows` set tinted with the
grey-500 channel in light mode and pure black in dark mode:

```
card      0 0 2px 0 rgba(145 158 171/.20), 0 12px 24px -4px rgba(145 158 171/.12)
dropdown  0 0 2px 0 rgba(145 158 171/.24), -20px 20px 40px -4px rgba(145 158 171/.24)
dialog    -40px 40px 80px -8px rgba(0 0 0/.24)
z1  0 1px 2px 0 rgba(145 158 171/.16)
z4  0 4px 8px 0 rgba(145 158 171/.16)
z8  0 8px 16px 0 rgba(145 158 171/.16)
z12 0 12px 24px -4px rgba(145 158 171/.16)
z16 0 16px 32px -4px rgba(145 158 171/.16)
z20 0 20px 40px -4px rgba(145 158 171/.16)
z24 0 24px 48px 0 rgba(145 158 171/.16)
primary 0 8px 16px 0 rgba(250 84 28/.24)   (same shape per semantic color)
```

## 5. Components

**Button** — radius 8, `fontWeight 700`, no uppercase, transition `0.25s
cubic-bezier(.4,0,.2,1)`. Heights: small 30, medium 36, large 48. `contained`
drops MUI's default elevation and uses the `customShadows` tint of its color;
`contained inherit` is grey-800 on light / grey-300 (dark text) on dark — this is
the demo's signature near-black CTA. `outlined` border
`rgba(145 158 171 / 0.32)`, 1px.

**Card** — radius 16, `customShadows.card`, no border, `transition: box-shadow
.3s`; hover lifts to `z20`.

**Chip** — radius 8, small height 24 / medium 32, soft variant
`rgba(145 158 171 / 0.16)`; colored soft variants use `rgba(<color>Channel /
0.16)` on a `<color>.dark` label, which is how stock and promo badges are drawn.

**OutlinedInput** — radius 8, height 56 (medium) / 40 (small), resting outline
`rgba(145 158 171 / 0.20)`, hover `text.primary`, focus 2px `primary.main`.

**Tabs** — no uppercase, `fontWeight 600→700` when selected, 3px indicator in
`text.primary`, 40px gap between tabs.

**Accordion** — transparent, no divider line, `py: 0.5`, summary `subtitle1`,
chevron rotates 180° when open.

**Overline + rule** — the reference's section eyebrow: 12px/700 uppercase in
`primary.main`, often above an h2.

## 6. Motion

Framer-motion only, and only three primitives, all `viewport={{ once: true }}`:

* `fadeInUp` — `opacity 0→1`, `y 24→0`, 0.5s `easeOut`.
* `stagger` — container with `staggerChildren: 0.08`.
* `scaleIn` — `scale .96→1` for cards and badges.

All of them collapse to a plain fade when `prefers-reduced-motion` is set.

## 7. What is deliberately not taken

* No compiled HTML/CSS/JS from the mirror is copied into the app.
* No photography, 3-D renders or illustrations from the demo. Product and
  category art is drawn in the app as inline SVG/CSS from `accentColor`, and
  icons come from an icon font-free inline set.
* The demo's invented statistics ("14k+ learners") are not imitated; the trust
  section states only what is verifiable.
