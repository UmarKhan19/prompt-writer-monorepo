---
name: Editorial Clarity
description: Monochrome editorial landing for Prompt Writer — ink on paper, serif headlines, generous reading room.
colors:
  bg: "#f9f9f9"
  ink: "#1a1c1c"
  muted: "#444748"
  primary: "#1a1a1a"
  on-primary: "#ffffff"
  border: "#e5e5e5"
  surface-lowest: "#ffffff"
  surface-well: "#f9f9f9"
  surface-container: "#eeeeee"
typography:
  display-lg:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 400
    lineHeight: "1.13"
    letterSpacing: "-0.02em"
  brief-display:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(1.625rem, 3vw, 2.5rem)"
    fontWeight: 400
    lineHeight: "1.2"
    letterSpacing: "normal"
  body-lg:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 2vw, 1.375rem)"
    fontWeight: 400
    lineHeight: "1.45"
  body-prose:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 2.5vw, 1.625rem)"
    fontWeight: 400
    lineHeight: "1.46"
  body-md:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "clamp(1rem, 1.5vw, 1.25rem)"
    fontWeight: 400
    lineHeight: "1.5"
  label-caps:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "clamp(0.75rem, 1vw, 0.8125rem)"
    fontWeight: 600
    lineHeight: "1.33"
    letterSpacing: "0.05em"
  code:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "clamp(0.875rem, 1.2vw, 1rem)"
    fontWeight: 400
    lineHeight: "1.57"
rounded:
  sm: "0.125rem"
  DEFAULT: "0.25rem"
  md: "0.375rem"
  lg: "0.5rem"
spacing:
  container: "1120px"
  container-demo: "1300px"
  gutter-mobile: "1.25rem"
  gutter-tablet: "2rem"
  gutter-desktop: "2.5rem"
  hero-pt-mobile: "6rem"
  hero-pt-desktop: "8rem"
  demo-panel-min-height: "26rem"
  demo-panel-padding-block: "4.25rem"
  output-scroll-max-mobile: "19rem"
  output-scroll-max-desktop: "26rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.DEFAULT}"
    padding: "0.625rem 1.25rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "rgba(26, 26, 26, 0.9)"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface-lowest}"
    textColor: "{colors.ink}"
    rounded: "{rounded.DEFAULT}"
    padding: "0.5rem 1rem"
    height: "2.25rem"
  button-secondary-hover:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.ink}"
  text-link:
    typography: "{typography.label-caps}"
    textColor: "{colors.ink}"
---

# Design System: Editorial Clarity

## 1. Overview

**Creative North Star: "The Architectural Manuscript"**

Editorial Clarity is the marketing surface for Prompt Writer — a scroll-story landing that treats prompts as published work, not chat transcripts. The page reads like a prestige literary journal crossed with an architect's specification sheet: centered hero, expansive whitespace, hairline structure, and typography that does the persuading. Personality comes from craft (serif display, label-caps wayfinding, mono output blocks), not from decoration.

The landing uses a **restrained monochrome** strategy: one ink family on a cool near-white ground. There are no accent colors, gradients, glows, or metric hero cards. The demo section is the proof — a two-column brief-to-output preview that shows architectural translation in situ. Prose sections carry the argument; chrome stays quiet.

This system explicitly rejects **generic AI SaaS** (purple gradients, eyebrow kickers, icon-card grids), **corporate enterprise** gray admin density, and **ChatGPT-clone** chat metaphors. Bold without slop: distinctive through hierarchy and copy, not saturated AI aesthetics.

**Key Characteristics:**

- Monochrome ink-on-paper palette with zero colored accents
- Young Serif display + Manrope UI + Geist Mono for prompt output
- Dual container widths: 1120px prose, 1300px demo (desktop)
- Flat surfaces defined by 1px hairline borders, never shadows
- Centered hero on all breakpoints; demo stacks on mobile
- Scroll-story section rhythm: hero → live preview → editorial prose → CTA link → minimal footer

## 2. Colors: The Monochrome Ink Palette

The palette is strictly monochromatic. Emphasis is achieved through weight, scale, and type pairing — never hue.

### Primary

- **Press Ink** (#1a1a1a): Primary buttons, skip-link focus surface, focus ring color. The actionable "commit" tone — solid, confident, no gradient.
- **Body Ink** (#1a1c1c): Headlines, prose paragraphs, demo brief text, navigation wordmark. Maximum legibility for long reading.

### Neutral

- **Cool Manuscript** (#f9f9f9): Page background (`--color-landing-bg`), demo output well on mobile. A true cool neutral, not warm cream.
- **Sheet White** (#ffffff): Demo panel surface, secondary button fill, input-like containers.
- **Smoke Metadata** (#444748): Subheadlines, section labels, footer copy. Mid-tone for secondary hierarchy without washing out.
- **Hairline Rule** (#e5e5e5): Borders on demo panel, mobile cards, footer divider, secondary button stroke.
- **Container Wash** (#eeeeee): Secondary button hover, subtle surface lift within the monochrome range.

### Named Rules

**The No-Accent Rule.** No colored accents on the landing. If emphasis is needed, use ink weight, display scale, or underline — never a hue break.

**The Cool-Neutral Ground Rule.** Background stays #f9f9f9 or #ffffff. Warm parchment, cream, or sand tones are prohibited; warmth lives in typography and copy voice, not body fill.

## 3. Typography

**Display Font:** Young Serif (Georgia fallback)
**Body Font:** Manrope (system-ui fallback)
**Mono Font:** Geist Mono (ui-monospace fallback)

**Character:** Serif display supplies editorial authority; Manrope keeps UI and prose modern and accessible; Geist Mono visually separates "the prompt artifact" from "the interface chrome."

### Hierarchy

- **Display** (400, clamp 2.25rem→3.75rem / lh 2.625rem→4.25rem, −0.01em→−0.02em): Hero h1 only. Use `text-wrap: balance`.
- **Brief display** (400, 1.625rem mobile / 2.5rem desktop, lh snug→3rem): Demo left column — the user's rough idea in serif, sized between body and hero.
- **Body large** (400, 1.125rem→1.375rem, lh 1.75rem→2rem): Hero subhead. Max width 36rem mobile / 44rem desktop. Use `text-wrap: pretty`.
- **Body prose** (400, 1.0625rem→1.625rem, lh 1.625rem→2.375rem): Editorial argument paragraphs. Cap line length implicitly via container (65–75ch effective).
- **Body medium** (400, 1rem→1.25rem): Header wordmark, footer, button text at lg+.
- **Label caps** (600, 0.75rem→0.8125rem, 0.05em tracking, uppercase): Section labels ("What you write"), text links ("Try it now →").
- **Code / output** (400, 0.875rem→1rem, lh 1.375rem→1.625rem): Structured prompt output in demo right column. Section headers within output use uppercase mono labels.

### Named Rules

**The Three-Voice Rule.** Young Serif for intent (hero, brief). Manrope for explanation (prose, UI). Geist Mono for artifact (generated prompt). Never swap mono into marketing prose.

**The Label-Caps Wayfinding Rule.** Small uppercase Manrope labels introduce sections and CTAs. No eyebrow kickers, no pill badges, no numbered step circles.

## 4. Elevation

This system is **flat by default**. Depth is communicated through structural hierarchy and tonal layering — never box-shadow, glow, or glassmorphism.

Hairline 1px borders (#e5e5e5) define demo panels, mobile card wells, and the footer rule. Background shifts (#ffffff vs #f9f9f9 vs #eeeeee) separate input-like zones from page ground. Hover states use background tint or underline, not lift.

The demo output column uses an internal scroll region (`max-height` 19rem mobile / 26rem desktop) with a slim 6px scrollbar thumb (#c4c7c7) — scroll affordance without floating panels.

### Named Rules

**The Flat-By-Default Rule.** Surfaces sit on one visual plane. Prohibited: drop shadows, inner glow, backdrop-filter blur, gradient overlays.

**The Hairline Structure Rule.** Containers are bordered at 1px #e5e5e5. Border-left accent stripes, thick colored rules, and card shadow stacks are forbidden.

## 5. Components

### Buttons

- **Shape:** Soft rectangle (4px / 0.25rem radius). No shadow.
- **Primary:** Solid Press Ink (#1a1a1a) background, white text, Manrope semibold. Min-height 44px mobile / 48px desktop. Padding 0.625rem 1.25rem (lg: 0.75rem 1.5rem). Hover: 90% ink opacity. Focus: 2px outline, 2px offset, ink color.
- **Secondary:** White fill, 1px Hairline Rule border, ink text, medium weight. Min-height 36px. Hover: Container Wash (#eeeeee) background. Same focus ring as primary.
- **Text link:** Label-caps typography, ink color, underline on hover only. Used for in-flow CTAs like "Try it now →".

### Navigation

- **Header:** `landing-container` (1120px), flex space-between. Wordmark: Manrope 14px semibold ink. Action: secondary button ("Open the writer"). Padding block 1.5rem mobile / 2rem desktop.
- **Skip link:** Screen-reader only until focused; becomes primary-button styled block top-left.

### Cards / Containers

- **Demo panel (desktop):** Single bordered rectangle (4px radius), white surface, two-column grid at lg+. Internal vertical rule between brief and output. Panel min-height 26rem desktop, padding-block 4.25rem inside columns.
- **Demo cards (mobile):** Stacked wells — brief in white bordered box; output in well (#f9f9f9) bordered box. No nested card-in-card shadows.
- **Containers:** `.landing-container` max 1120px for hero, prose, header, footer. `.landing-container-demo` max 1300px at lg+ for demo only. Gutters: 1.25rem → 2rem → 2.5rem across breakpoints.

### Prompt Preview (signature component)

- **Left column:** Label-caps muted label, then brief-display serif quote.
- **Right column:** Label-caps muted label, scrollable mono structured output (ROLE, GOALS, CONSTRAINTS, OUTPUT FORMAT headings as uppercase mono).
- **Mobile:** Same content, vertically stacked with 2.5rem (space-y-10) between brief and output blocks.

### Footer

- Hairline top border, container flex space-between. Manrope 14px Smoke Metadata. No link columns or social icon grids.

## 6. Do's and Don'ts

### Do:

- **Do** keep the landing monochrome — ink, smoke, and cool neutrals only.
- **Do** use Young Serif for hero and demo brief; Geist Mono exclusively for generated prompt text.
- **Do** center the hero on all breakpoints with generous top padding (pt-24 mobile, pt-32 desktop).
- **Do** widen the demo section to 1300px at lg+ while keeping prose at 1120px.
- **Do** define regions with 1px #e5e5e5 borders and background tonal shifts.
- **Do** use label-caps uppercase labels for section wayfinding.
- **Do** provide visible focus rings (2px outline, 2px offset) on all interactive elements.
- **Do** honor `prefers-reduced-motion` for any future landing animations.

### Don't:

- **Don't** use purple gradients, neon accents, glassmorphism, or glow — the generic AI SaaS look.
- **Don't** add hero metrics, icon-card feature grids, or eyebrow kickers on every section.
- **Don't** adopt corporate enterprise patterns: dense gray panels, table-heavy layouts, risk-averse chrome.
- **Don't** mimic ChatGPT: full-screen chat bubbles as the primary metaphor.
- **Don't** add colored accent stripes, numbered step circles, or drop shadows on cards.
- **Don't** use warm cream/sand/parchment body backgrounds — the ground stays cool #f9f9f9.
- **Don't** nest bordered cards inside bordered cards without structural reason.
- **Don't** put mono type in marketing prose paragraphs — reserve it for prompt artifacts.