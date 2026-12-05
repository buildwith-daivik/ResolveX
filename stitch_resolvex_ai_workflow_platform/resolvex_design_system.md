---
name: "ResolveX Design System"
description: "Clean, high-trust enterprise SaaS design system for ResolveX, pairing Midnight Navy navigation with Cloud White analytical workspaces and Electric Blue / Violet AI accents."
---

## Overview

ResolveX is an AI-powered workflow automation platform that transforms everyday operational issues—starting with complaint and maintenance management for colleges, apartments, and offices—into intelligent, automated workflows.

The visual language is **Corporate Modern & Minimalist**: calm, structured, and high-trust. Light Cloud White workspaces (`#F8FAFC`) and crisp white cards provide generous breathing room for dense operational data, anchored by a grounded Midnight Navy (`#101827`) sidebar. Electric Blue (`#2563EB`) drives primary user actions, while Violet (`#8B5CF6`) is reserved exclusively for AI classification, priority prediction, and automation intelligence.

## Colors

The palette preserves ResolveX's exact brand colors alongside contrast-verified container and foreground pairs:

- **Midnight Navy (`#101827`):** Persistent sidebar shell, primary headings, and dark marketing anchors.
- **Electric Blue (`#2563EB`):** Primary CTAs, active navigation indicators, and interactive links.
- **Violet (`#8B5CF6`):** AI intelligence signals, automated classification badges, and workflow nodes.
- **Cloud White (`#F8FAFC`):** Primary application canvas background.
- **Slate Grey (`#64748B`):** Supporting metadata, timestamps, and secondary labels.
- **Success Green (`#16A34A`) & Warning Amber (`#F59E0B`):** Semantic status indicators paired with high-contrast container tints.

```yaml
colors:
  midnight-navy: "#101827"
  on-midnight-navy: "#F8FAFC"
  midnight-navy-surface: "#1E293B"
  on-midnight-navy-surface: "#E2E8F0"
  midnight-navy-muted: "#94A3B8"
  electric-blue: "#2563EB"
  on-electric-blue: "#FFFFFF"
  electric-blue-hover: "#1D4ED8"
  electric-blue-container: "#EEF0FF"
  on-electric-blue-container: "#002A78"
  violet: "#8B5CF6"
  on-violet: "#0A101A"
  violet-strong: "#6D3BD7"
  on-violet-strong: "#FFFFFF"
  violet-container: "#F6EDFF"
  on-violet-container: "#3C0091"
  cloud-white: "#F8FAFC"
  on-cloud-white: "#101827"
  surface: "#FFFFFF"
  on-surface: "#101827"
  surface-subtle: "#F1F5F9"
  on-surface-subtle: "#334155"
  slate-grey: "#64748B"
  on-slate-grey: "#FFFFFF"
  outline: "#E2E8F0"
  outline-strong: "#CBD5E1"
  success-green: "#16A34A"
  on-success-green: "#272727"
  success-container: "#DCFCE7"
  on-success-container: "#005320"
  warning-amber: "#F59E0B"
  on-warning-amber: "#101827"
  warning-container: "#FFEEDE"
  on-warning-container: "#653E00"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#93000B"
```

## Typography

ResolveX uses **Inter** across all display, headline, and body levels for crisp geometric legibility in data-dense tables and calm marketing copy, paired with **JetBrains Mono** for complaint IDs (`RX-2041`), timestamps, and rule identifiers.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.6px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop applications use a persistent `256px` Midnight Navy sidebar paired with a fluid Cloud White main workspace (`max-w-[1360px]` inner content container) with `24px`–`32px` page padding. Marketing pages use a `1200px` max-width centered grid with generous `64px`–`96px` vertical section rhythm. Mobile viewports collapse multi-column grids to single columns and move the sidebar behind a clean top header toggle. All spacing adheres to a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

ResolveX relies on **tonal layering and hairline outlines** rather than heavy drop shadows. Primary cards sit as crisp `#FFFFFF` surfaces on `#F8FAFC` Cloud White backgrounds, bounded by a `1px` `outline` (`#E2E8F0`) and a subtle ambient shadow (`0 1px 2px rgba(16, 24, 39, 0.04)`). Interactive hover states lift slightly with a `0 4px 12px rgba(16, 24, 39, 0.06)` shadow and `outline-strong` (`#CBD5E1`) border.

## Shapes

Corners are crisp and modern—rounded enough to feel approachable without looking toy-like. Buttons and inputs use `8px` (`DEFAULT`), cards and panels use `12px` (`md`), feature showcases use `16px` (`lg`), and status pills/avatars use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, responsive, and restrained. Button hovers, sidebar item transitions, and row highlights resolve in `150ms` using `ease-out`. Drawers, modals, and AI analysis previews enter over `220ms` with a decelerating curve. Only `transform`, `opacity`, `background-color`, and `border-color` are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, operational, and reassuring. Write like an intelligent operations partner—concise and action-oriented, never buzzword-heavy or robotic.
- **Capitalisation:** Sentence case for headings, navigation labels, table headers, and button labels (`Report an issue`, `Assign department`).
- **Terminology:** Use *issue* or *complaint* consistently for reported problems, *department* for routing teams (Facilities, IT Support, Security, Housekeeping), and *AI triage* for automated classification.
- **Button labels:** Verb + noun (`Report an issue`, `Submit complaint`, `Assign staff`, `Export report`).
- **Numbers & dates:** Use `tabular-nums` for all counts, percentages, SLA timers, and complaint IDs (`RX-2041`). Relative times for recent activity (`12m ago`, `2h ago`), absolute dates for tables (`Dec 4, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
