---
version: alpha
name: ZappFlow OS — Frame (video / frame layer)
description: >
  Dark tech-premium adaptation of Blue Professional for ZappFlow OS. The unit is the frame
  (1920×1080). Deep navy ground (#081320), near-white headlines, a teal→blue flow accent
  (teal #13D8C7 primary, cobalt #2563F3 secondary) with a scarce orange (#FFB133) spark,
  Space Grotesk display + Inter body, soft glassy tinted cards (teal 6% fill / 22% border /
  10–14px radius) with NO harsh shadows, pill chrome, and a teal progress bar. Motion out of scope.
unit: the frame — 1920×1080 primary; 9:16 and 1:1 documented
principle: atoms are sacred · composition is free · numbers come from the script

colors:
  bg: "#081320"
  bg-deep: "#0D1A2B"
  primary: "#13D8C7"
  secondary: "#2563F3"
  spark: "#FFB133"
  text: "#F5F8FC"
  text-muted: "#9BAEC1"
  text-light: "#5A6B7E"
  accent-light: "rgba(19, 216, 199, 0.10)"
  accent-medium: "rgba(19, 216, 199, 0.18)"
  border: "rgba(19, 216, 199, 0.22)"
  card-bg: "rgba(37, 99, 243, 0.08)"
  positive: "#22D3B6"
  negative: "#F56C78"

radii:
  pill: "100px"
  card-lg: "14px"
  card-md: "12px"
  card-sm: "10px"
  bar: "6px"
  circle: "50%"

typography:
  # — reading ramp (Inter body + Inter chrome) —
  body:    { fontFamily: "Inter", cqw: 0.85, weight: 400, lineHeight: 1.6, color: "text-muted" }
  h4-eyebrow:{ fontFamily: "Space Grotesk", cqw: 0.8, weight: 600, tracking: "0.14em", upper: true, color: "primary" }
  tag:     { fontFamily: "Inter", px: 12, weight: 500, color: "primary" }
  counter: { fontFamily: "Inter", px: 13, weight: 500, tracking: "0.05em", color: "text-muted" }
  # — display / numerical ramp (Space Grotesk, near-white headings / teal numerals) —
  h3:      { fontFamily: "Space Grotesk", cqw: 1.25, weight: 500, lineHeight: 1.3, tracking: "-0.02em", color: "text" }
  stat-num:{ fontFamily: "Space Grotesk", cqw: 1.9, weight: 700, lineHeight: 1.0, color: "primary" }
  blockquote:{ fontFamily: "Space Grotesk", cqw: 2.4, weight: 500, lineHeight: 1.35, color: "text" }
  h2:      { fontFamily: "Space Grotesk", cqw: 2.6, weight: 600, lineHeight: 1.1, tracking: "-0.02em", color: "text" }
  metric-value:{ fontFamily: "Space Grotesk", cqw: 3.0, weight: 700, lineHeight: 1.0, color: "primary" }
  h1:      { fontFamily: "Space Grotesk", cqw: 4.2, weight: 700, lineHeight: 1.08, tracking: "-0.025em", color: "text" }
  quote-mark:{ fontFamily: "Space Grotesk", cqw: 8.0, weight: 700, lineHeight: 0.5, color: "primary", opacity: 0.18 }

spacing:
  pad-x: "5cqw"
  pad-y-top: "5cqw"
  gap-cards: "1.4cqw"
  accent-line: "60px × 4px"

components:
  card-tinted:
    backgroundColor: "{colors.card-bg}"
    border: "1.5px solid {colors.border}"
    rounded: "{radii.card-lg}"
    shadow: "none"
    description: "Universal content card. Glassy navy-blue tint, teal hairline border, NO harsh shadow."
  metric-card:
    backgroundColor: "{colors.card-bg}"
    border: "1.5px solid {colors.border}"
    rounded: "{radii.card-lg}"
    typography: "{typography.metric-value} ({colors.primary}) + {typography.metric-label} + {typography.metric-desc}"
    description: "+ optional inline ↑/↓ change chip ({colors.positive}/{colors.negative} text, no fill)."
  tag-pill:
    backgroundColor: "{colors.accent-light}"
    textColor: "{colors.primary}"
    rounded: "{radii.pill}"
    typography: "{typography.tag}"
    description: "Top-right of the slide-header."
  cta-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.bg}"
    rounded: "{radii.pill}"
    typography: "Space Grotesk 600"
    shadow: "soft teal glow on the CTA — the system's only glow"
    description: "The one solid element. Near-black navy text on teal."
  accent-line:
    backgroundColor: "{colors.primary}"
    size: "60×4, 2px radius"
    description: "Above cover titles / eyebrow separators. May run the teal→blue→orange flow gradient on brand moments."
  bar-track:
    backgroundColor: "{colors.accent-light}"
    fill: "{colors.primary} (display:block so width resolves)"
    rounded: "{radii.bar}"
    description: "28px track; fill carries the value."
  step-circle:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.bg}"
    rounded: "50%"
    size: "56px"
    description: "Sequential steps fade opacity 1.0→0.85→0.7→0.55."
  split-highlight:
    backgroundColor: "{colors.accent-light}"
    borderLeft: "4px solid {colors.primary}"
    rounded: "{radii.card-md}"
    description: "Inline pull-quote callout."
  slide-header:
    typography: "{typography.h4-eyebrow} (teal) left, tag-pill right; {typography.h2} below"
    description: "Top band of every content frame."
  atmosphere:
    elements: "flow-line ribbons (teal→blue→orange), 3×3 teal dot grid, concentric closing rings, radial navy glow"
    description: "Cover/closing only. Never on content frames."
  progress-bar:
    backgroundColor: "{colors.primary}"
    size: "3px tall, bottom edge, width grows with index"
    description: "Persistent progress strip."
---

# ZappFlow OS — Frame (video / frame layer)

## Brand adaptation (READ FIRST — the frontmatter is the source of truth)

This is the **blue-professional** preset re-skinned into a **dark tech-premium** system for
**ZappFlow OS**. The YAML frontmatter above (colors · typography · components) is **normative and
already correct — use it verbatim.** The prose below is the ORIGINAL preset's intent; read it
THROUGH the frontmatter — wherever the preset says "cream", the ground is now **deep navy**:

- **Ground is DARK** — every frame starts on `{colors.bg}` deep navy (#081320), optionally a soft
  radial glow toward `{colors.bg-deep}`. Never a light/cream ground.
- **Fonts** — display **Space Grotesk**, body **Inter**. Ignore any preset font name in prose.
- **Colors** — use the frontmatter hex. Where the preset prose says "cobalt/cream", read the
  remapped ZappFlow values: teal `{colors.primary}` is the hero accent; cobalt `{colors.secondary}`
  is the flow partner; orange `{colors.spark}` is a scarce spark. Headlines are near-white.
- **The flow motif** — the brand's "Z" is built from teal→blue→orange flow lines. Reserve the
  three-color gradient for brand moments (accent-line, the Z mark, cover/closing atmosphere); inside
  content frames, teal carries the accent and blue/orange stay scarce.

## Overview

ZappFlow OS at frame scale is a **dark, calm, tech-premium system: restraint with one strong
commitment.** A deep-navy ground and a single saturated teal that carries most accents — eyebrow,
metric, CTA, bar, progress. Cobalt is the flow partner; orange is a rare spark. No pastel clutter,
just navy, teal, and a tight ladder of cool grays. The register is a modern AI-operating-system
keynote: measured, confident, readable at distance, never a busy corporate dashboard.

The voice is two faces in fixed roles: **Space Grotesk** (display, every numeral, all chrome —
eyebrows uppercase 0.14em) and **Inter** (body, muted cool-gray, line 1.6). Headlines are near-white;
teal is reserved for accent moments. Depth is **soft and glassy** — 8% blue card fills with 22% teal
borders and 10–14px radii — never harsh-shadowed. The restraint is the premium signal.

**Key characteristics at frame scale:**

- **Deep navy ground** on every frame; **single teal** as the primary accent (blue + orange scarce).
- **Space Grotesk** (display/numerals/chrome) + **Inter** (body) — near-white headlines, teal numerals.
- **Glassy tinted cards** — blue 8% fill, teal 22% 1.5px border, 10–14px radius, **no harsh shadow**.
- **Pill chrome** (100px) — tag pills + the one solid teal CTA; teal **progress bar**.
- **Soft rounded corners everywhere** (no square corners save the progress bar).
- **Atmosphere** (flow ribbons, dot grid, rings, radial glow) on cover/closing only.

## The Frame

### Frame Craft Bar

Three eyeball tests gate every frame before any structural check:

- **Squint** — one **near-white headline or teal numeral** dominates at 3–6× its neighbor.
- **Silence** — content frames read **balanced, not crowded**; the **dashboard is the one dense exception**.
- **Restraint** — a **single teal accent** carries most things; headlines stay near-white (never teal); no harsh shadows (glassy tint does the lift); positive/negative inline-text only.
- **Reference** — aim at a **modern AI-OS keynote**; failure looks like a **heavy-outlined, multi-color dashboard**.

- **Primary:** 1920×1080 (16:9). Display authored in **`cqw`** (`px ÷ 1920 × 100 = cqw`).
- **Vertical:** 1080×1920 (9:16). **Square:** 1080×1080 (1:1).
- **Safe area:** `pad-x` 5cqw; bottom reserves room for the counter + progress bar.

**The container law (load-bearing).** Every frame ground sets `container-type: size`; ALL
frame-relative units are `cqw`/`cqh` against it — never `vw`. Card radii stay px (10–14px); the
pill radius stays 100px; borders stay 1–1.5px.

## Colors

`{colors.bg}` deep navy is the universal ground; `{colors.primary}` teal is the primary accent —
eyebrow, numeral, CTA, bar fill, progress, the 4px highlight left-rule. `{colors.secondary}` cobalt
is the flow partner (gradients, the Z mark, secondary bars); `{colors.spark}` orange is a **scarce**
spark (one small highlight per frame at most). Headlines are `{colors.text}` near-white (never teal);
body is `{colors.text-muted}` cool gray; tertiary is `{colors.text-light}`. Cards fill
`{colors.card-bg}` (8% blue) with `{colors.border}` (22% teal) borders. `{colors.positive}` teal-green
/ `{colors.negative}` coral appear **only inline** on directional change chips — never as fills.

## Typography

Two ramps. The **reading ramp** (Inter body 0.85cqw muted; Space Grotesk eyebrow uppercase 0.14em
teal) carries copy + chrome; the **display/numerical ramp** (Space Grotesk `h3` 1.25cqw → `h1`
4.2cqw near-white; numerals `stat-num`/`metric-value` in teal) carries headings and figures.

- **Legibility floor:** any load-bearing line ≥ **1.4cqw**; px chrome (tag/counter) is colophon only.
- **Fit-to-measure:** size the headline to its length. Cap the block at **≤ 78cqw**; ≤3 words → `h1`; 4–6 → `h2`; 7+ → `h3`. Teal numerals scale `metric-value`→`stat-num` by card size.
- **Headlines near-white, −0.025em**; **eyebrows teal, uppercase, 0.14em**; **numerals teal 600–700**; **body Inter 400 muted, line 1.6**. No italic, no uppercase body, no teal headline.

## Depth & Surface

Soft and glassy — never harsh-offset. Depth from:

- **Glassy tinted cards** — 8% blue fill + 22% teal 1.5px border + 10–14px radius reads as lifted on navy.
- **Border-left accent** — the 4px teal rule on split-highlight blocks pulls a callout forward.
- **Rounded corners** — the 10–14px radius is part of the softness; square corners break it.

**Ceiling:** no harsh black box-shadows on content (a soft teal glow on the CTA is the only glow); no opaque teal borders; no harsh outlines.

## Shapes

- **100px** — tag pills, CTA, nav buttons (pill chrome).
- **14/12/10px** — cards by size (large metric / standard stat / detail + mini).
- **6px** — bar tracks + fills. **50%** — step circles, nav circles, dots, closing rings.
- **0** — only the progress bar. No square-cornered content.

## Components

- **card-tinted / metric-card** — the universal glassy-tint content cards (no harsh shadow).
- **tag-pill / cta-button / accent-line** — the teal pill chrome + the one solid CTA + the 60×4 rule.
- **bar-track / step-circle / split-highlight** — teal data + sequence + callout patterns.
- **slide-header** (eyebrow + tag pill) — the structural rhythm; **atmosphere** (flow ribbons/dots/rings/glow) on cover/closing only; **progress-bar** on every frame.

## Frame Treatments

> Recipe: ground · container · composes · focal · chrome · accent · silence · Fixed/Free · density.
> Atmosphere only on cover/closing; content frames carry the slide-header rhythm.

### 1 · Cover (identity · move: flow ribbons · left)

**Ground** deep navy + a soft radial glow + teal→blue→orange flow ribbons sweeping the right ~40% +
a 3×3 teal dot grid. **Composes** accent-line, meta, h1, body sub. **Focal** a 2-line Space Grotesk
`h1` near-white, left, under a teal accent-line + meta. **Chrome** counter + progress bar. **Accent**
the teal line + flow ribbons. **Silence** the ribbon field holds the right third. **Fixed** near-white
h1, teal accents, atmosphere here only. **Free** title, meta. **Density** low.

### 2 · Dashboard (data · move: 3-up metric grid · the dense frame)

**Ground** navy, `pad-x`. **Composes** slide-header (eyebrow + tag-pill), h2, 3× metric/tinted card.
**Focal** a row of glassy cards — teal `metric-value` + Inter label + muted desc + optional
green/coral change chip. **Chrome** eyebrow left, tag-pill right; progress bar. **Accent** the teal
numerals. **Silence** tight — the density exception. **Fixed** 8% tint cards, 22% borders, no harsh
shadow, teal numerals. **Free** figures (from script), labels. **Density** dense-exception.

### 3 · Bar Ranking (data · move: teal bars · left)

**Ground** navy, `pad-x`. **Composes** eyebrow, h2, bar-track rows. **Focal** 3–5 labeled
teal-fill bars on teal-10% tracks with teal percentages. **Chrome** eyebrow; progress bar.
**Accent** the teal fills + figures. **Silence** moderate. **Fixed** 6px tracks, teal fills.
**Free** rows, values (from script). **Density** standard.

### 4 · Pull Quote (quote · move: concentric rings · centered)

**Ground** navy, centered, with faint concentric closing-rings behind. **Composes** quote-mark,
blockquote, cite. **Focal** a Space Grotesk `blockquote` near-white under an 18%-opacity teal
quote-mark; an uppercase teal-muted cite beneath. **Accent** the faint rings + quote-mark. **Silence**
~55%. **Fixed** near-white quote, soft rings. **Free** quote, cite. **Density** low.

### 5 · Split + Highlight (content · move: asymmetric split · left)

**Ground** navy, two columns. **Composes** eyebrow, h2, body, split-highlight block. **Focal** an
Inter body column beside a teal-10% highlight block (4px teal left rule) carrying an inline pull
quote. **Accent** the highlight's left rule. **Silence** generous gutter. **Fixed** tinted highlight,
4px teal rule. **Free** body, callout. **Density** standard.

### 6 · Closing / CTA (closer · move: centered rings + CTA)

**Ground** navy + concentric closing-rings + a faint flow ribbon. **Composes** accent-line, h1, body,
cta-button. **Focal** a Space Grotesk `h1` near-white, centered, with the one solid teal `cta-button`
pill below. **Accent** the CTA + rings. **Silence** ~60%. **Fixed** one CTA, near-white h1, soft rings.
**Free** sign-off, CTA label. **Density** low.

## Composition Rules

### Do

- Start every frame on **deep navy**; let **teal carry most accents** (eyebrow, numeral, CTA, bar, progress).
- Set headlines **near-white, −0.025em**; eyebrows **teal uppercase 0.14em**; numerals **teal 600–700**.
- Use **glassy tinted cards** (8% blue fill, 22% teal border, 10–14px radius, no harsh shadow); body Inter 400 muted, line 1.6.
- Keep all chrome **pill-shaped (100px)**; one solid teal CTA per closing frame.
- Reserve **atmosphere** (flow ribbons, dots, rings, glow) for cover/closing; content frames keep the slide-header rhythm.
- Lean left on cover/dashboard/split, centered on quote/closer.
- Use the **teal→blue→orange flow gradient** only for brand moments (accent-line, Z mark, atmosphere).

### Don't

- No pastel clutter; no teal headlines; orange never more than a scarce spark.
- No harsh black drop shadows on content (only the soft teal CTA glow); no opaque teal borders.
- No square corners (save the progress bar); no font substitutes; no uppercase body.
- Don't use the green/coral change chips as general accents — directional comparisons only.
- Don't fill space with heavier borders — add substance; don't blow a headline edge-to-edge.
- Never fall back to a light/cream ground.

## Aspect-Ratio Behavior

| Treatment         | 16:9                       | 9:16                           | 1:1                      |
| ----------------- | -------------------------- | ------------------------------ | ------------------------ |
| Cover             | title left, ribbons right  | title top, ribbon band below   | title upper, dots corner |
| Dashboard         | 3 cards across             | 3 stacked                      | 2×2                      |
| Bar Ranking       | 3–5 bars                   | 3–5 bars (tighter)             | 3 bars                   |
| Pull Quote        | centered, rings behind     | centered, taller               | centered                 |
| Split + Highlight | side-by-side               | stacked                        | stacked                  |
| Closing / CTA     | centered + CTA             | centered + CTA                 | centered + CTA           |

`pad-x` holds on the short edge; re-step display above the 1.4cqw floor. The cover flow ribbons
become a top/bottom band on 9:16. Numerals stay Latin Arabic digits in CJK builds.

## Approved Entities

Product name: **ZappFlow OS** (aka ZappFlow AI). No real customers or third-party logos are defined —
render any such mark as a placeholder. Figures, metrics, and quotes are content; the system supplies
navy + teal + blue + a scarce orange + cool grays.

## Numerals & Claims (hard rule)

Never invent figures, financials, percentages, or dates at frame scale. Render slots as `— figure —`,
`{metric}`, `+NN%`, `↑ —`. Metric cards, bar values, and stat cells especially carry placeholders
until the script supplies them. Directional chips require a real comparison from the script.

## Pre-Render Self-Audit

- **Squint** — one near-white headline or teal numeral dominates per frame.
- **Silence** — content frames balanced, not crowded; only the dashboard runs dense.
- **Single accent** — teal primary; blue scarce; orange a rare spark; headlines near-white; positive/negative inline only.
- **Type** — Space Grotesk headings −0.025em near-white, teal eyebrows 0.14em + numerals; Inter body muted line 1.6; ≥1.4cqw floor.
- **Depth** — glassy tinted cards (no harsh shadow), soft rounded corners, 22% teal borders; no square content corners.
- **Anchor** — left on cover/dashboard/split, centered on quote/closer; atmosphere on cover/closing only.
- **Ground** — deep navy everywhere; never cream.
- **Fabrication** — every numeral traces to the script, else placeholder.

## Known Gaps

- **Motion intentionally out of scope.** frame.md specifies composition only.
- **Space Grotesk + Inter via Google Fonts.** CJK pairing (Noto Sans SC 700 display / Noto Sans SC 400 body) carries over; the eyebrow's uppercase+tracking signal weakens in CJK — pair it with the accent-line.
- **9:16 / 1:1 are guidance**; verify the floor and that the flow ribbons reflow to a band.
- Flow ribbons (SVG/gradient), dot grid, concentric rings, radial glow, and bars are CSS/SVG-only; no external imagery is required.
