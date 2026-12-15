# UI Context

> **Two-file design system.**
> This file owns **consistency** — tokens, fonts, components, and reusable UI patterns.
> The `awwards-design` skill owns **creativity** — layout composition, scene-building, motion, and anti-template decisions.
> When both apply, use this file for *what things look like* and the skill for *how they are arranged*.

## Theme

[Describe the overall visual language — e.g. Dark only.
No light mode. The design language is a dark technical
workspace — near-black backgrounds, layered surfaces,
and vivid accent colors for interactive elements.]

## Colors

[Define your color tokens as CSS custom properties.
All components must use these tokens — no hardcoded
hex values. These tokens apply to ALL surfaces including
expressive landing sections and marketing pages.]

| Role            | CSS Variable       | Value    |
| --------------- | ------------------ | -------- |
| Page background | `--bg-base`        | `#[hex]` |
| Surface         | `--bg-surface`     | `#[hex]` |
| Primary text    | `--text-primary`   | `#[hex]` |
| Muted text      | `--text-muted`     | `#[hex]` |
| Primary accent  | `--accent-primary` | `#[hex]` |
| Border          | `--border-default` | `#[hex]` |
| Error           | `--state-error`    | `#[hex]` |
| Success         | `--state-success`  | `#[hex]` |

## Typography

[Fonts apply across all surfaces — app UI, landing pages,
and expressive sections. Display/monumental usage (large
headlines, scene type) uses the same font families at
editorial or monumental scale — not a different font.]

| Role                      | Font              | Variable        |
| ------------------------- | ----------------- | --------------- |
| UI text / body            | [e.g. Geist Sans] | `--font-sans`   |
| Code / mono               | [e.g. Geist Mono] | `--font-mono`   |
| Display / expressive type | [same or distinct] | `--font-display` |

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
| Inline / small UI | `rounded-[size]` |
| Cards / panels    | `rounded-[size]` |
| Modals / overlays | `rounded-[size]` |

## Component Library

[e.g. shadcn/ui on top of Tailwind. Components live
in components/ui/. Use the CLI to add new components
rather than writing from scratch.]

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

[e.g. Lucide React. Stroke-based icons only. Sizes:
h-4 w-4 for inline, h-5 w-5 for buttons.]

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
