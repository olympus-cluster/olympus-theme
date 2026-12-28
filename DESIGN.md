# Olympus: visual design spec

Theme for UIkit 3.25.34 (LESS). One shared character; each app supplies `@olympus-primary` and `@olympus-accent` and nothing else.

## 1. Idea and signature

The look is **Temple**: a bar in the app's own colour across the top with a Greek key pattern hanging under it, like the painted band on a temple. Below it, pale stone with a trace of the app's colour, white cards with soft corners and a small shadow, and headings in GFS Didot, a Greek typeface, in the app's colour.

**The key pattern** appears in two places only: under the navbar, and as three units in `uk-divider-icon`. Never as a border around things or a background.

**The painted cut** marks a place or an amount: a V-shaped groove drawn as two hard-edged faces. Light always comes from the upper left, so the upper (or left) face is in shade and the lower (or right) face catches light. An empty cut is stone-coloured. A cut filled with the app's primary means *here* or *this much*.

| Cut | Drawn as | Means |
|---|---|---|
| Rule | 1px `cut-shade` + 1px `cut-light` below | A structural end: above a total, `hr` |
| Recess | 1px `control-line` border, 2px soft shade inside the top, 1px `cut-light` below | You can put something here: inputs, checkbox, trough |
| Painted cut | 3px `paint-deep` + 3px `paint` + 1px `cut-light` | You are here: current nav item, tab, page, selected row |
| Filled trough | 12px trough; the filled part is 6px `paint-deep` over 6px `paint` | How much: progress |

**No cuts** on headings or text (no `text-shadow`, ever), around cards, on buttons at rest, on hover, on alerts, or as decoration between paragraphs. Never paint a cut with the accent or a status colour, except a progress bar the app marks as over its limit (section 4). At most one painted cut per navigation group. Ordinary separators are a flat 1px `line`, not a cut.

Everything else stays quiet: sentence case, no decorative gradients, nothing that moves on hover.

```less
.ol-rule()        { border: 0; border-top: 1px solid var(--ol-cut-shade); border-bottom: 1px solid var(--ol-cut-light); height: 0; }
.ol-recess()      { box-shadow: inset 0 2px 0 var(--ol-recess), 0 1px 0 var(--ol-cut-light); }
.ol-cut-bottom()  { background-image: linear-gradient(to top, var(--ol-cut-light) 0 1px, var(--ol-paint) 1px 4px, var(--ol-paint-deep) 4px 7px, transparent 7px); }
.ol-cut-top()     { /* the same stripes from the top: paint-deep, paint, cut-light */ }
.ol-cut-left()    { /* the same stripes from the left */ }
```

Cuts are borders, box-shadows or hard-edged background stripes (inset shadows leak faint side lines at fractional pixel edges), so they need no extra elements or pseudo-elements and never move the layout.

## 2. Tokens

### 2.1 How colours are derived

Inputs: primary `P` = hsl(h, S, L), accent `A` = hsl(ah, aS, aL). Constants: `s = min(S * 0.45, 24%)` for light stone and `min(S * 0.35, 18%)` for dark, `si = min(S * 0.4, 30%)` for ink. A grey primary gives grey stone; a strong one gives stone that is clearly tinted with it.

**step(colour, against, ratio)**: keep hue and saturation, move lightness 1 point at a time (down in light mode, up in dark) until contrast with *every* colour in `against` meets `ratio`. It always ends, because black or white passes. Contrast = `(L1 + .05) / (L2 + .05)` using LESS `luma()` divided by 100. Test the rounded 8-bit colour, not the unrounded HSL. A recursive guarded mixin or a small plugin function are both fine.

**label(fill)**: `#fff` if it reaches 4.5:1 on the fill; otherwise `dark` = hsl(h, si, 8%) if that does; otherwise neither fits (a narrow band of mid-tones), so move the fill one more point and try again. The move is down in light mode, and up in dark mode.

**S(light)** = page, sheet, field, sunken, primary-tint. **S(dark)** = page, sheet, field, sunken, slab, primary-tint. "All surfaces" below means this set.

| Token `--ol-*` | Light | Dark | Must meet |
|---|---|---|---|
| `page` | hsl(h, s, 95%) | hsl(h, s, 10%) | |
| `sheet` cards, menus, dialogs | `#fff` | hsl(h, s, 15%) | |
| `field` inside of inputs | `#fff` | hsl(h, s, 8%) | |
| `sunken` troughs, hover wash | hsl(h, s, 90%) | hsl(h, s, 7%) | |
| `slab` secondary card, tooltip | hsl(h, s, 18%) | hsl(h, s, 22%) | |
| `line` decorative separator | hsl(h, s, 84%) | hsl(h, s, 29%) | none; never the only cue |
| `ink` | hsl(h, si, 12%) | hsl(h, s, 92%) | 7:1 on all surfaces and status tints |
| `quiet` secondary text, placeholder | step from hsl(h, s, 42%) | step from hsl(h, s, 60%) | 4.5:1 on all surfaces |
| `control-line` input and button edges | step from hsl(h, s, 58%) | step from hsl(h, s, 40%) | 3:1 on all surfaces |
| `cut-shade` | hsl(h, s, 66%) | hsl(h, s, 2%) | decorative |
| `cut-light` | `#fff` | hsl(h, s, 34%) | decorative |
| `recess` | `cut-shade` at 45% alpha | `cut-shade` | decorative |
| `primary` button and card fill | `P`, unchanged (moves only if no label fits) | hsl(h, min(S, 70%), L), up until 3:1 on page, sheet, sunken and a label fits | label 4.5:1 |
| `primary-hover` | see below | see below | label 4.5:1 |
| `primary-active` | see below | see below | label 4.5:1 |
| `on-primary` | label(primary) | label(primary) | 4.5:1 on all three fills |
| `paint` | step from `primary`, with a 22% floor (below) | step from `primary` | 3:1 on all surfaces |
| `paint-deep` | `paint` lightness - 12 | `paint` lightness - 18 | decorative; `paint` carries the 3:1 |
| `primary-tint` selected row | hsl(h, min(S, 45%), 90%) | hsl(h, min(S, 35%), 17%) | ink 7:1 |
| `primary-text` links | step from `primary` | step from `primary`, saturation at most 60% | 4.5:1 on all surfaces |
| `focus` | = `primary-text` | = `primary-text` | 3:1 (gets 4.5:1) |
| `accent` | step from `A`, 3:1, then until a label fits | same, saturation at most 70% | 3:1 on all surfaces |
| `on-accent` | label(accent) | label(accent) | 4.5:1 |
| `accent-text` | step from `accent` | step from `accent`, saturation at most 60% | 4.5:1 on all surfaces |
| `overlay` behind dialogs | hsl(h, si, 8%) at 60% alpha | `#000` at 70% alpha | |
| `lift` cards | `0 1px 2px` at 8%, `0 3px 10px` at 7% | the same at 40% and 25% | |
| `float` layers over the page | `0 8px 24px` hsl(h, si, 8%) at 18% | `0 8px 24px #000` at 60% | |

**Light `paint`** starts from the primary's hue and saturation at lightness `max(primary lightness, 22%)`, then steps. The 22% floor keeps two visible faces when the primary is almost black.

**Hover and active fills** move away from the label, so contrast never falls below the label's own:

| Label | Hover | Active |
|---|---|---|
| white, fill lightness 11% or more | -6 | -10 |
| white, fill lightness under 11% | +8 | +14 |
| dark, fill lightness 90% or less | +5 | +8 |
| dark, fill lightness over 90% | -6 | -10 |

**What happens to awkward inputs**: a pale yellow primary stays pale yellow on buttons and cards with dark text; its `paint`, edges and links step down to a dark ochre. A near-black primary stays near-black in light mode; in dark mode the fill rises to a readable mid-grey. The app never has to pick a second value.

`npm test` checks every pair in the last column, in every scope, for the four palettes and six awkward inputs.

### 2.2 Fixed status colours

| Token | Light | Dark | Light tint | Dark tint |
|---|---|---|---|---|
| `success` | `#1b6338` | `#74c691` | `#d7eadf` | `#1b3224` |
| `warning` | `#754a00` | `#e2b050` | `#f1e4c6` | `#362b12` |
| `danger` | `#a82a10` | `#f79a84` | `#f6e0da` | `#3f2018` |
| `on-status` text on a status fill | `#ffffff` | `#14100f` | | |

Tint tokens are `success-tint`, `warning-tint`, `danger-tint`. Each colour reaches 4.5:1 on every surface and on its own tint; `on-status` reaches 4.5:1 on each fill.

**Danger against a red accent.** Hera's pomegranate (hue 348) and danger (hue 10) are both reds and will not be told apart by hue alone. The difference is form:

- **Danger is the only thing in Olympus with a 2px outline**: button, invalid field, alert, notification, label. Everything else has 1px or none.
- **Accent is never an outline.** It is a solid fill (badge, marker) or coloured text at weight 600 ("Overdue"), class `ol-attention`.
- Danger always comes with words that say what is wrong or what will be lost ("Delete guest", "Enter an amount in euros, such as 12,50"). Never a red box or icon alone.
- Accent never appears on a button. Success and warning likewise always carry a word, which also separates success from a green primary.

Role in one line: **primary = where you are and what you can do; accent = what needs your attention; danger = what is broken or cannot be undone.**

### 2.3 Dark mode

Set the light tokens on `:root`, the dark ones on `@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) }` and on `[data-theme='dark']`. Set `color-scheme` in each. The light direction does not flip: shade stays on top. In dark mode the lit edge does most of the work.

### 2.4 Coloured surfaces and `uk-light`

Use one mechanism: **redefine the tokens on the container**, so every component inside simply works. All UIkit `*-color-mode` variables are `none`, so UIkit does not add its own white rules (a pale primary would get white text).

| Scope | Selectors | Tokens |
|---|---|---|
| Slab | `.uk-card-secondary`, `.uk-tile-secondary`, `.uk-section-secondary`, `.uk-overlay-primary`, `.uk-tooltip`, `.uk-lightbox`, `.uk-light` | The whole dark set, plus `sheet` = `slab`. `.uk-light` sets no background |
| Dark on light | `.uk-dark` | The whole light set |
| Painted | `.uk-card-primary`, `.uk-tile-primary`, `.uk-section-primary`, `.uk-navbar-container` | Below |
| Page again | Menus inside `.uk-navbar-container` | The light or dark set |

Painted scope: `ink`, `quiet`, `control-line`, `primary-text`, `focus`, `paint`, `accent`, `accent-text`, `success`, `warning`, `danger`, `primary` = the outer `on-primary`; a hovered or pressed primary button inverts, so `primary-hover`, `primary-active` = the outer `primary-active`. `on-primary`, `on-accent`, `on-status`, `page`, `sheet`, all tints = the outer `primary`. `field`, `sunken` = the outer `primary-active`. `line` = `on-primary` at 35% alpha. `cut-shade` = black at 45%, `cut-light` = white at 35%, `paint-deep` = `on-primary` at 60%. Status is then carried by words and the 2px outline only. **LESS must write these as literal colours per mode**, because `--ol-primary: var(--ol-on-primary)` next to its reverse is a cycle and fails. Each scope also sets `color: var(--ol-ink)`.

Set all `@inverse-global-*` variables to the matching `var(--ol-*)`.

### 2.5 Type

| Role | Family | Package | Files | Bytes |
|---|---|---|---|---|
| Headings, large figures | GFS Didot, 400 only | `@fontsource/gfs-didot` | `gfs-didot-latin-400-normal.woff2`, `gfs-didot-greek-400-normal.woff2` | see `fonts/` |
| Body, controls, tables | Commissioner, variable `wght` | `@fontsource-variable/commissioner` 6.0.1 | `commissioner-latin-wght-normal.woff2`, `commissioner-greek-wght-normal.woff2` | 39,056 + 14,832 |

Both OFL-1.1; the licences are in `fonts/`. GFS Didot was drawn by the Greek Font Society from the Didot types used in Greek printing since the 1800s, and Hera already uses it. Commissioner has Greek drawn as a first script and is also in Hera.

Both cover monotonic Greek and basic Latin. GFS Didot also has polytonic Greek, but Commissioner does not.

- Copy the `unicode-range` values from each package's `index.css`. `font-display: swap`. Preload nothing.
- Weights in use: GFS Didot 400; Commissioner 400, 500, 600. No others.
- Fallbacks: `'GFS Didot', Didot, Georgia, serif` and `'Commissioner Variable', system-ui, sans-serif`.
- No italic file is shipped. `em` may be synthesised; blockquotes stay upright.
- `text-transform: none` everywhere, including `@nav-header-text-transform`, buttons, labels, table heads and tabs. Commissioner drops the tonos in runs of Greek capitals; that is correct Greek, not a bug.

| Step | Size / line | Face, weight | UIkit variables |
|---|---|---|---|
| Small | 14 / 20 | body 400 | `@global-small-font-size` |
| Base | 16 / 24 | body 400 | `@global-font-size`, `@global-line-height: 1.5` |
| Medium | 18 / 26 | body 400 | `@global-medium-font-size` (lead, large button) |
| Large | 21 / 28 | heading 400 | `@global-large-font-size`, card title, legend, `h3` |
| XLarge | 28 / 34 | heading 400 | `@global-xlarge-font-size`, `h1` on phones |
| 2XLarge | 40 / 46 | heading 400 | `@global-2xlarge-font-size` |

`h1` 30px, from 960px 40px. `h2` 24px, from 960px 26px. `h3` 21/28. `h4` body 600 18/26. `h5` body 600 16/24. `h6` body 600 14/20. `h1` to `h3` use `primary-text`; `h4` to `h6`, card and dialog titles use `ink`. `@base-heading-font-weight: 400`, `@base-heading-margin-top: 32px`.

| `heading-*` | small | medium | large | xlarge | 2xlarge | 3xlarge |
|---|---|---|---|---|---|---|
| Phone | 28 | 34 | 40 | 46 | 52 | 60 |
| From 960px | 34 | 40 | 46 | 60 | 76 | 96 |
| From 1200px | 34 | 46 | 60 | 76 | 96 | 120 |

Line height 1.15 at 34px and above, 1.05 at 76px and above. Letter-spacing `-0.01em` from 34px. Two sizes, not weight or colour, make hierarchy. Prose at most 70 characters wide (`@container-small-width: 720px`).

**Amounts**: `font-variant-numeric: tabular-nums lining-nums; white-space: nowrap`. Apply it by default in table cells, `dd`, `uk-badge`, `uk-countdown-number` and number inputs. One large figure per screen may use GFS Didot at 32 to 40px.

### 2.6 Space, size, line, radius, shadow, motion

| Group | Values |
|---|---|
| Margins | `@global-small-margin` 8, `@global-margin` 16, `@global-medium-margin` 32, `@global-large-margin` 48, `@global-xlarge-margin` 80 |
| Gutters | `@global-small-gutter` 12, `@global-gutter` 20, `@global-medium-gutter` 32, `@global-large-gutter` 48 |
| Control heights | `@global-control-height` 40, small 32, large 52 |
| Touch | `@media (pointer: coarse), (max-width: 639px)`: every button, input, nav link, tab, icon button, pagination and close at least 44 x 44. Small controls keep their font size and grow to 44 |
| Lines | 1px everywhere, 2px danger only, 3px focus, 6px painted cut |
| Radius | `@ol-radius` 10 for surfaces, `@ol-radius-control` 7 for buttons, inputs and messages, `@ol-radius-small` 5 for items inside them. Badges and pills are fully round |
| Shadow | `--ol-lift` on cards. `--ol-float` on layers over the page: drop, dropdown, dropbar, dialog, notification, dragged item |
| Motion | 120ms ease-out for colour; 160ms ease-out for opening (opacity only); 300ms for progress width. No scale, slide, lift or entrance animation by default |

**Focus**, everywhere: `:focus-visible { outline: 3px solid var(--ol-focus); outline-offset: 2px }`. Use offset `-3px` for items flush in a container (nav, tab, table row, accordion title). Never remove it, including on inputs. Set `@base-focus-outline-*` accordingly.

**prefers-reduced-motion: reduce**: all transition and animation durations 0.01ms; the spinner turns once every 3s instead of stopping; slideshows do not autoplay.

**forced-colors: active**: borders survive, shadows and fills do not. Current items get `text-decoration: underline; text-decoration-thickness: 4px`. Checkbox, radio, range, select: `appearance: auto; background-image: none`. Progress: `forced-color-adjust: none`, trough `Canvas` with a 1px `CanvasText` border, bar `Highlight`. Selected rows: `outline: 2px solid Highlight; outline-offset: -2px`. Focus: `outline-color: Highlight`.

**Images inside controls.** UIkit's `.svg-fill()` bakes a literal colour into a data URI and cannot read a custom property. Emit whole images as tokens for each mode and scope: `--ol-img-check`, `--ol-img-indeterminate`, `--ol-img-radio` (colour `on-primary`) and `--ol-img-select` (colour `ink`), then set `background-image: var(--ol-img-check)` in `.hook-form-misc`.

## 3. Palettes

| App | Primary | Accent | Why |
|---|---|---|---|
| olympus | `#5f2f4b` porphyry | `#1f5fa8` Egyptian blue | Porphyry is itself a stone, and no app or status colour is near it, so the default never looks like an app |
| hera | `#0b5f66` peacock | `#a3263f` pomegranate | Given |
| hermes | `#3a3f86` indigo | `#93357a` murex | Dye of a traveller's cloak; calm for listening at night |
| hygieia | `#1f6f5c` | `#7a3f7d` mallow | Mallow is a healing plant and sits far from green, success and danger |

**Light**

| Token | olympus | hera | hermes | hygieia |
|---|---|---|---|---|
| `page` | `#f4f0f3` | `#eff5f5` | `#f0f0f5` | `#eff5f4` |
| `sheet` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `field` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `sunken` | `#e9e2e6` | `#dfebec` | `#e1e2ea` | `#dfece9` |
| `slab` | `#35272f` | `#233739` | `#262736` | `#233934` |
| `line` | `#dcd0d7` | `#ccdee0` | `#cfd0dd` | `#cce0db` |
| `ink` | `#231a1f` | `#152628` | `#1a1a23` | `#182522` |
| `quiet` | `#7b5b6e` | `#466e72` | `#585b7e` | `#446f64` |
| `control-line` | `#99758a` | `#598d91` | `#787aa1` | `#578e81` |
| `cut-shade` | `#b59baa` | `#93babd` | `#999bb8` | `#93bdb3` |
| `cut-light` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `primary` | `#5f2f4b` | `#0b5f66` | `#3a3f86` | `#1f6f5c` |
| `primary-hover` | `#4b253b` | `#08454a` | `#313571` | `#185748` |
| `primary-active` | `#3d1e30` | `#063438` | `#2b2e62` | `#14473b` |
| `on-primary` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `paint` | `#5f2f4b` | `#0b5f66` | `#3a3f86` | `#1f6f5c` |
| `paint-deep` | `#361b2b` | `#052c2f` | `#282b5b` | `#123f34` |
| `primary-tint` | `#eedde7` | `#daeff1` | `#dbddf0` | `#daf1ec` |
| `primary-text` | `#5f2f4b` | `#0b5f66` | `#3a3f86` | `#1f6f5c` |
| `accent` | `#1f5fa8` | `#a3263f` | `#93357a` | `#7a3f7d` |
| `on-accent` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `accent-text` | `#1f5fa8` | `#a3263f` | `#93357a` | `#7a3f7d` |

**Dark**

| Token | olympus | hera | hermes | hygieia |
|---|---|---|---|---|
| `page` | `#1d161a` | `#151d1e` | `#16161d` | `#151e1c` |
| `sheet` | `#2b2227` | `#1f2c2d` | `#21222c` | `#1f2d2a` |
| `field` | `#171215` | `#111818` | `#121217` | `#111816` |
| `sunken` | `#141012` | `#0f1515` | `#0f1014` | `#0f1514` |
| `slab` | `#3f3139` | `#2e4142` | `#303140` | `#2e423d` |
| `line` | `#53414b` | `#3d5557` | `#404154` | `#3d5751` |
| `ink` | `#ede8eb` | `#e7eeee` | `#e8e8ed` | `#e7eeed` |
| `quiet` | `#ae98a5` | `#90afb2` | `#9698b0` | `#8db0a7` |
| `control-line` | `#937687` | `#669093` | `#777998` | `#669389` |
| `cut-shade` | `#060405` | `#040606` | `#040406` | `#040606` |
| `cut-light` | `#614c58` | `#476466` | `#4b4c63` | `#47665f` |
| `primary` | `#a75284` | `#187f87` | `#5e64b9` | `#25836d` |
| `primary-hover` | `#924873` | `#13666d` | `#4b51ad` | `#1e6b59` |
| `primary-active` | `#854269` | `#10565c` | `#454b9f` | `#195b4b` |
| `on-primary` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` |
| `paint` | `#b36592` | `#1c97a1` | `#6f75c1` | `#2b9b80` |
| `paint-deep` | `#7e3e63` | `#0f4e53` | `#404694` | `#175345` |
| `primary-tint` | `#3a1d2e` | `#1c383b` | `#1c1e3b` | `#1c3b33` |
| `primary-text` | `#c78eaf` | `#31b9c4` | `#9397d0` | `#35bf9e` |
| `accent` | `#307fd9` | `#da5f78` | `#c257a6` | `#b470b7` |
| `on-accent` | `#171215` | `#0e1a1b` | `#111218` | `#101917` |
| `accent-text` | `#70a2db` | `#e493a3` | `#d180bc` | `#c999cb` |

`focus` equals `primary-text`.

The tables come from the build: run `node scripts/design-tables.js` after changing a recipe.

## 4. Components

States not listed follow the shared rules: hover changes colour only; focus-visible is the 3px outline; disabled has no fill, a `line` border, `quiet` text and `cursor: not-allowed` (never opacity).

### Part A: full detail

**Button** (`uk-button`). Commissioner 500, 16px, 40px high including border, 18px side padding, `border: 1px solid`, radius 7, no shadow, 8px gap between buttons. The label says what happens ("Save guest").

| Variant | Default | Hover | Active / `aria-pressed='true'` |
|---|---|---|---|
| default | `sheet` fill, `ink` text, `control-line` border | `sunken` fill, `ink` border | `sunken`, inset `0 2px 0 cut-shade`; pressed toggle: `ink` fill, `sheet` text |
| primary | `primary`, `on-primary`, `paint` border, weight 600 | `primary-hover` | `primary-active`, inset `0 2px 0 paint-deep` |
| secondary | `ink` fill, `sheet` text, `ink` border | `primary-hover` fill | `ink` fill, inset `0 2px 0 cut-shade` |
| danger | `sheet` fill, `danger` text, **2px** `danger` border, weight 600 | `danger` fill, `on-status` text | same, inset `0 2px 0` black at 35% |
| text | no fill or border, `ink`, 1px underline | `primary-text`, 2px underline | `primary-text` |
| link | no fill or border, `primary-text`, 1px underline, padding 0 | 2px underline | `ink` |

Small: 14px, 32px high, 12px padding. Large: 18px, 52px high, 28px padding. Line height = height minus both borders (38; 36 for danger). One primary button per view. Button group: borders overlap by -1px; the pressed one uses the toggle style. A danger button sits at the left end of a dialog footer, away from Save.

**Form.**

| Part | Rule |
|---|---|
| Input, select, textarea | 40px, 16px text (16px at small size on phones too, or iOS zooms), padding 0 10px, textarea 8px 10px. `field` fill, `ink` text, 1px `control-line`, recess |
| Hover | border `ink` |
| Focus | outline 3px `focus`, offset 2px. The fill does not change |
| Disabled | `background: transparent`, `line` border, no recess, `quiet` text. Read-only: the same with `ink` text |
| Placeholder | `quiet`, opacity 1. An example, never the label |
| Invalid (`uk-form-danger`, `aria-invalid='true'`) | `danger` border plus `inset 0 0 0 1px danger` in place of the recess (reads as 2px, no shift); text stays `ink`. A `uk-text-danger` 14/20 message at weight 500 sits 6px below and is linked with `aria-describedby` |
| Valid (`uk-form-success`) | 1px `success` border, only next to a word such as "Available" |
| Select | `--ol-img-select` at right, 28px right padding |
| Checkbox, radio | 22px (small 18, large 26). `field` fill, 1px `control-line`, recess. Checked: `primary` fill, `paint` border, inset `0 2px 0 paint-deep`, check image. Hover: `ink` border. Disabled checked: `sunken` fill, `quiet` image. Label row at least 44px on touch, 10px gap, whole label clickable |
| Range | Track 6px `sunken` with recess. Thumb 22px square, `paint`, 1px `sheet` border; hover `ink`; focus outline on the thumb. Touch: thumb 28px, 44px hit height |
| Label (`uk-form-label`) | 500, 15/20, `ink`, 4px below. Optional fields say "(optional)"; no asterisks |
| Legend | `h3` style |
| Stacked spacing | 16px between fields. Horizontal: label column 180px |
| Blank | transparent, no border; 1px `line` below; focus outline as usual |
| Icon in input | `quiet`; as a button, hover `ink` |

**Card.**

| Variant | Rule |
|---|---|
| default | `sheet`, 1px `line` border, radius 10, `lift` |
| primary | Painted scope on `primary`, border `paint`. At most one per screen |
| secondary | Slab scope on `slab`, no border in light, 1px `line` in dark |
| hover (`uk-card-hover`) | border becomes `control-line`, fill unchanged. Primary: `primary-hover` fill. Only for cards that are links. No lift |
| Focus | card link: outline, offset 2px |
| Selected (`aria-current`, `aria-selected`) | cut-left, `primary-tint` fill |

Body padding 20, from 1200px 24; small 16; large 32. Title 21/28 GFS Didot, 8px below. Header and footer: 12px vertical padding, separated by a flat 1px `line`. Card badge: accent, as `uk-badge`. Do not nest cards; use dividers inside. Wrap a section in a card only when it is one unit that can be read alone (the budget); lists may sit directly on the page.

**Navbar.** Painted scope: filled with `primary`, 56px high, with the key pattern in the page colour hanging 12px below it. The pattern sits in a see-through bottom border, so content starts beneath it. Not sticky by default.

| Part | Rule |
|---|---|
| Logo | The god's symbol (section 5), then the name in GFS Didot 28px, `ink`, no underline |
| Item | Commissioner 500, 16px, `quiet`, 14px side padding, no underline |
| Hover, open | `sunken` fill |
| Active | `ink` + cut-bottom, sitting on the navbar's own rule |
| Focus | outline, offset -3px |
| Disabled | `quiet`, no hover change |
| Dropdown | `sheet`, 1px `control-line`, `float`, 8px padding, 240px wide. Items 40px; hover `sunken`; active cut-left |
| Transparent (`uk-navbar-transparent`) | no fill, no rule; use inside `uk-light` or `uk-dark` |
| Phone (below 960px) | 52px bar: logo left, `uk-navbar-toggle` right (44px, with the word "Menu") opening an offcanvas |
| Phone, app style | For at most five short items: the same `uk-navbar-container` with `uk-position-bottom uk-position-fixed` fixed to the bottom. No key pattern, items share the width, 13px 500, 56px high plus `env(safe-area-inset-bottom)`; active uses **cut-top**. If a Greek label does not fit at 320px, shorten the word or use the toggle; never shrink the text. Give the page the same bottom padding |

**Table.** 16px, `ink`. Cells 10px 12px (small 6px 12px, large 16px 12px); the first and last cells keep their padding so the selected marker never touches text.

| Part | Rule |
|---|---|
| Head | 500, 14px, `quiet`, sentence case, bottom aligned, 1px `control-line` below |
| Divider | flat 1px `line` between rows |
| Striped | odd rows `color-mix(in srgb, var(--ol-sunken) 50%, transparent)`, no divider lines |
| Hover (`uk-table-hover`) | `sunken`. Only when the row can be opened |
| Selected (`uk-active`) | `primary-tint` on the row, cut-left on its **first cell** (shadows on `tr` are unreliable) |
| Footer, total | 600, 16px, `ink`, with a rule above (`inset 0 1px 0 cut-shade, inset 0 2px 0 cut-light` on the cells). This is the only cut inside a table |
| Amounts | `uk-text-right` on both `th` and `td`, tabular figures, no wrap, currency after the number: 1.250,00 €. Negative uses − (U+2212) |
| Overdue | the word in `ol-attention` (`accent-text`, 600), before the date. The amount stays `ink` |
| Caption | 14px, `quiet`, left |
| Phone | `uk-table-responsive` stacks cells; amounts go left aligned at 600. For two-column lists prefer `uk-list-divider` with a flex row |

**Modal.** `sheet`, 1px `control-line`, radius 10, `float`, over the `overlay`. Width 560, side margin 12px on phones. A dialog taller than the screen scrolls as a whole. Don't make only its body scroll: in a browser `<dialog>`, Chrome then focuses that box instead of the first field.

| Part | Rule |
|---|---|
| Title | GFS Didot, 24/30, left, says the action ("Edit expense") |
| Header | `sheet` fill, 16px 20px, no line below |
| Body | 20px, from 640px 24px |
| Footer | `sheet` fill, 12px 20px, flat `line` above. Buttons right: Cancel, then primary. Danger far left. On phones the buttons stack full width, primary first |
| Close | 44px target, `quiet`; hover `ink` on `sunken` |
| Full | `page` fill, no border |
| Motion | opacity 160ms, no slide |
| Confirm a deletion | say what goes and that it cannot be undone; buttons "Keep it" (default) and "Delete guest" (danger). Focus starts on the safe one |

### Part B: all other components

| Component | Rule |
|---|---|
| Link | `primary-text`, 1px underline offset 0.2em; hover 2px underline; active `ink`. `uk-link-muted` `quiet`; `uk-link-text`, `uk-link-heading` inherit, underline on hover. Visited is not distinguished |
| Heading divider | flat 1px `line` below, 8px gap |
| Heading bullet | UIkit's own `::before`: 6px wide, 0.8em high, split `paint-deep` / `paint` by an inset shadow |
| Heading line | UIkit's `::before`/`::after` as 1px `line` |
| Divider | `hr`: rule, 32px margins. `divider-icon`: three units of the key pattern in `paint`, `line` sides. `divider-small`: 48px rule. `divider-vertical`: 1px `cut-shade` + 1px `cut-light` at right |
| List | 8px gaps. `divider`: flat `line`, 10px padding. `striped`: as table. Bullets `quiet`, round |
| Description list | `dt` 14px `quiet`; `dd` 18px 600 `ink`, tabular, 2px apart. Divider: flat `line` |
| Icon | `currentColor`. `uk-icon-link` `quiet`, hover `ink`. `uk-icon-button` 40px square, `sheet`, 1px `control-line`; hover `sunken`; active as button |
| Progress | 12px, `sunken`, inset `0 1px 0 cut-shade`, `0 1px 0 cut-light` below. Bar `paint` with inset `0 6px 0 paint-deep`. Over limit (app adds `uk-form-danger`): bar flat `danger`, and the figure above must say "Over budget by". Always with the numbers in text |
| Section | default `page`; muted `sunken`; primary Painted; secondary Slab. Padding 32, from 960px 48. No borders |
| Tile | as section. Padding 20, from 960px 32 |
| Container | default 1200, small 720, large 1400, xlarge 1600, expand none. Side padding 16, from 640px 24 |
| Close | 20px icon in a 44px target, `quiet`; hover `ink`; needs `aria-label` |
| Spinner | `paint` stroke, 1.5px. Shown after 400ms, with text when over 2s |
| Totop | 44px, radius 7, `lift`, `sheet`, 1px `control-line`, `ink` icon; hover `sunken` |
| Marker | 28px, round, `accent`, `on-accent` icon; hover `ink` fill, `sheet` icon |
| Alert | 12px 16px, `ink` text, first words 600. Default `sheet` with 1px `control-line`; primary `primary-tint` with 1px `paint`; success and warning: tint with a 1px border in their colour; danger: tint with a **2px** border. No side stripe |
| Placeholder | `sunken`, 1px dashed `control-line`, 32px 20px, left aligned: one sentence and one button. Drag over: 1px solid `paint`, `primary-tint` |
| Badge | 22px high, 7px padding, `accent`, `on-accent`, 600 13px, tabular. A count that needs action; otherwise plain text |
| Label | 14px 500, 2px 8px, sentence case. Default `sunken`, `ink`. Success, warning: tint with their text colour. Danger: tint, `danger` text, 2px border |
| Overlay | default `sheet` at 92%, `ink`; primary: `slab` at 88% in Slab scope. Never text directly on a photo |
| Article | title 34px, from 960px 40px, GFS Didot, meta 14px `quiet` with commas, not dots; lead 18px; 70 characters |
| Comment | title 600 16px, meta 14px `quiet`; primary: `primary-tint`, 16px padding. Round avatar. Replies indented 24px, no line |
| Search | default: as input. Navbar: as input, 40px. Large: 64px, 21px text. Icon `quiet`, toggle hover `ink` |
| Accordion | title 600 16px, 44px min, flat `line` between items, UIkit icon at right in `quiet`; hover `sunken`; open title keeps `ink`. Content 8px above, 16px below |
| Drop | no surface of its own; 8px from its target |
| Dropdown | `sheet`, 1px `control-line`, `float`, 8px padding, min 200. Items 40px, hover `sunken`, active cut-left, header 14px 600 `ink` |
| Dropbar | as dropdown, full width, only a bottom border, 20px padding |
| Dropnav | items as subnav; open item `sunken` |
| Slideshow | flat; no captions over images without an overlay. Never autoplays by default |
| Slider | flat; 20px gutter; the next item is partly visible |
| Sticky | no change on stick, except `sheet` fill and the navbar rule when content passes under it |
| Offcanvas | bar `sheet`, 280px, 1px `control-line` on the inner side, 16px; `overlay` behind. `@offcanvas-bar-color-mode: dark`. Fades in, does not push |
| Switcher | no style; content appears without animation, 16px under its tab |
| Leader | dots in `quiet`, `uk-leader-fill` 8px gap; amount after it is tabular |
| Notification | `sheet`, `ink`, 1px `control-line`, `float`, 14px 16px, 360px; phone: full width less 12px. Success and warning: border in their colour. Danger: 2px, and does not time out. Others 6s |
| Tooltip | `slab` with Slab scope, 14px, 6px 10px, no arrow, max 260. Never the only place for information |
| Sortable | handle `quiet`, `grab`. Dragged: `sheet`, 1px `paint`, `float`. Gap: `sunken`. Empty: placeholder style. Needs a keyboard way too |
| Countdown | number GFS Didot 40px (60 from 960px), tabular; label 14px `quiet` below; separator `quiet`. No boxes |
| Thumbnav | radius 5; active cut-bottom under the image. No fading |
| Iconnav | `quiet`, 44px target; hover `ink`; active `primary-text` with cut-bottom |
| Nav | items 40px, 16px, `quiet`; hover `ink` on `sunken`; active `ink` 600 with cut-left and 16px left padding for every item. Header 14px 600 `ink`. Divider flat. Primary: 21px GFS Didot. Sublist 14px, 16px indent |
| Subnav | `quiet` 500; hover `ink`; active `ink` + cut-bottom. Divider: flat `line`. Pill: round, 1px `control-line`, active `primary` fill, `on-primary` text |
| Breadcrumb | 14px, links `quiet`, last item `ink`. UIkit's `::before` slash in `quiet` |
| Pagination | 40px squares, `quiet`; hover `sunken`, `ink`; active `ink` 600 with cut-bottom; disabled plain `quiet` |
| Tab | 16px 500, `quiet`, 10px 14px, one flat `line` under the row; hover `ink`; active `ink` + cut-bottom covering the line; disabled `quiet`. Left and right tabs carry the cut on the side with the line. On phones the row scrolls sideways |
| Slidenav | 44px, `sheet` at 92%, `ink` icon; hover solid `sheet` |
| Dotnav | 12px dots in a 24px target (44px on touch), 1px `control-line`, `field`; hover `ink` border; active `paint` with inset `0 6px 0 paint-deep` |
| Lightbox | `#000` at 92% with `.uk-light`; caption 14px on `slab`; controls 44px |
| Inverse (`uk-light`) | Slab scope, section 2.4. Only on photos, video or `slab` |

## 5. Logos

One symbol per god, drawn like a figure on black-figure pottery: a solid shape, details left as gaps, no outlines around it.

| App | Symbol | File |
|---|---|---|
| olympus | The mountain as the roof of a temple | `logos/olympus.svg` |
| hera | The eye of a peacock's feather, with a heart in it | `logos/hera.svg` |
| hermes | The winged helmet | `logos/hermes.svg` |
| hygieia | Her bowl, and the snake that drinks from it | `logos/hygieia.svg` |

- 64 by 64 grid, one colour (`currentColor`), gaps and strokes at least 3 units so it holds at 16px.
- In a page it takes the size and colour of the text around it. As an app icon it is white on a rounded tile in the primary; the build makes `dist/<app>-icon.svg` from the same drawing.
- A new god gets one thing they are known for. If two gods share a thing, draw the part that differs.

## 6. Rejected

- **Square corners, grey stone, no shadows** (the first look). Too hard, flat and grey.
- **Amphora** (dark bar, Alegreya) and **Aegean** (white bar with a wave, GFS Neohellenic). Temple's coloured bar makes each app recognisable at once.
- **A thin primary underline for current items.** It looked like any tab bar. Splitting it into a shaded and a lit face made it read as cut.
- **Letterpress shadow on headings.** Dated, and it blurs small Greek accents.
- **Coloured stripe at the left of alerts and invalid fields.** It also looked like "you are here". Replaced by the 2px outline reserved for danger.
