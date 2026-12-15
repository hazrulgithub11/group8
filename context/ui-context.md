# UI Context

> **Two-file design system.**
> This file owns **consistency** — tokens, fonts, components, and reusable UI patterns.
> The `awwards-design` skill owns **creativity** — layout composition, scene-building, motion, and anti-template decisions.
> When both apply, use this file for *what things look like* and the skill for *how they are arranged*.

## Theme

Light only. A friendly, mobile-first look: a deep indigo hero header
with soft violet/plum glows, white rounded cards that overlap the hero,
solid royal-blue round buttons, pastel stickers and badges that tilt
slightly, on an off-white page. Responsive: a single column on mobile
(with a floating price bar), and on desktop (`lg`) an asymmetric
layout inside `max-w-6xl` — questionnaire on the left, a sticky tilted
quote "ticket" on the right lifted higher into the hero.

## Colors

All tokens live in `app/globals.css` and are exposed as Tailwind
colors via `@theme inline`. No hardcoded hex values in components.

| Role               | CSS Variable            | Tailwind     | Value     |
| ------------------ | ----------------------- | ------------ | --------- |
| Page background    | `--bg-base`             | `background` | `#f7f8fa` |
| Surface            | `--bg-surface`          | `card`       | `#ffffff` |
| Balance panel      | `--bg-panel`            | `panel`      | `#ebf3fe` |
| Primary text       | `--text-primary`        | `foreground` | `#16172b` |
| Muted text         | `--text-muted`          | `muted-foreground` | `#5e6072` |
| Primary accent     | `--accent-primary`      | `brand` / `primary` | `#1410df` |
| Accent soft (pill) | `--accent-primary-soft` | `brand-soft` | `#dfe6ff` |
| Teal (gains)       | `--accent-teal`         | `teal`       | `#0fb3a0` |
| Teal soft (pill)   | `--accent-teal-soft`    | `teal-soft`  | `#c9f6f4` |
| Aqua (pocket icon) | `--accent-aqua`         | `aqua`       | `#2cd4d9` |
| Hero base          | `--hero-deep`           | `hero-deep`  | `#0e0bc8` |
| Hero glow left     | `--hero-violet`         | `hero-violet`| `#6f4ab9` |
| Hero glow right    | `--hero-plum`           | `hero-plum`  | `#8a3d8b` |
| Promo cyan         | `--promo-cyan`          | `promo-cyan` | `#b2fffb` |
| Promo mint         | `--promo-mint`          | `promo-mint` | `#baf6d4` |
| Promo blush        | `--promo-blush`         | `promo-blush`| `#fce6e6` |
| Border             | `--border-default`      | `border`     | `#e6e8ef` |
| Error              | `--state-error`         | `destructive`| `#dc2626` |
| Success            | `--state-success`       | `success`    | `#0fb3a0` |

## Typography

[Fonts apply across all surfaces — app UI, landing pages,
and expressive sections. Display/monumental usage (large
headlines, scene type) uses the same font families at
editorial or monumental scale — not a different font.]

| Role                      | Font              | Variable        |
| ------------------------- | ----------------- | --------------- |
| UI text / body            | Figtree           | `--font-sans`   |
| Code / mono               | Geist Mono        | `--font-mono`   |
| Display / expressive type | Figtree           | `--font-display` |

Money amounts use `tabular-nums`; the hero balance is `text-[2rem] font-bold`.

**Type scale registers** (applies when using the `awwards-design` skill):

| Register    | Approx. size     | Use                                      |
| ----------- | ---------------- | ---------------------------------------- |
| Monumental  | 10vw–20vw        | Hero word, page statement                |
| Editorial   | 3rem–6rem        | Section titles interacting with visuals  |
| Body large  | 1.25rem–1.5rem   | Lead paragraph                           |
| Body        | 1rem             | Standard text                            |
| Fine        | 0.7rem–0.85rem   | Labels, captions, metadata, UI details   |

## Border Radius

| Context           | Class            |
| ----------------- | ---------------- |
| Inline / small UI | `rounded-md` (rate pills), `rounded-full` (buttons, avatars) |
| Cards / panels    | `rounded-[1.1rem]`–`rounded-[1.25rem]` |
| Modals / overlays | `rounded-[2rem]` (also the desktop app frame) |

## Component Library

shadcn/ui on top of Tailwind v4. Generic controls live in
`components/ui/`. Customer quote screen pieces live in
`components/quote/` (`quote-header`, `questionnaire`, `quote-ticket`,
`quote-history`, `quote-builder`). Mock data lives in `lib/quote-data.ts`.
Status badges use `statusMeta` tones: brand (quoted/new price), teal
(approved/covered), blush (with underwriter), muted (declined).

**Scope:** Component library is for UI controls — buttons, inputs,
dialogs, dropdowns, modals, tables. It is **not** the system for
composing marketing sections, landing pages, or expressive scenes.
For those, follow the `awwards-design` skill for composition,
but use tokens and UI components from this file within those scenes.

## Layout Patterns

### App UI
- [Pattern — e.g. Editor: full-viewport split with left sidebar, center canvas, right sidebar]
- [Pattern — e.g. Sidebars: fixed width with border separator]
- [Pattern — e.g. Modals: centered overlay with backdrop blur]
- [Pattern — e.g. Navbar: top bar with bottom border]

### Marketing / Landing / Creative Sections
For landing pages, hero sections, marketing pages, and any
expressive page section: follow the `awwards-design` skill for
composition and layout. Do not apply App UI layout patterns here.
Still use tokens (colors, fonts, radius) from this file within those scenes.

## Icons

Lucide React, stroke-based only. `size-4` inline, `size-5` small
buttons, `size-6` inside round action buttons. Promo illustrations
are composed from Lucide icons in `text-brand` at `strokeWidth={1.4}`.

## Skill Integration

This file and the `awwards-design` skill are designed to coexist:

| Concern                        | Authority              |
| ------------------------------ | ---------------------- |
| Color tokens                   | This file              |
| Font families                  | This file              |
| Border radius                  | This file              |
| Icons                          | This file              |
| UI components (button, dialog) | This file              |
| App layout patterns            | This file              |
| Page/section composition       | `awwards-design` skill |
| Asymmetry, overlap, depth      | `awwards-design` skill |
| Motion and scroll behavior     | `awwards-design` skill |
| Anti-template decisions        | `awwards-design` skill |
| Typography scale in scenes     | `awwards-design` skill |

When adding a new section or page: read this file for tokens,
then apply the `awwards-design` skill for how the section is composed.
