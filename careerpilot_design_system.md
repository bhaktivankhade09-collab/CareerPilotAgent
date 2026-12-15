---
name: "CareerPilot - Design System"
description: "Dark cinematic, high-contrast technical design system for CareerPilot AI, an engineering student career-readiness and skill-gap intelligence platform."
---

## Overview

CareerPilot AI is an analytical, career-readiness and skill-gap intelligence platform built exclusively for engineering students. The interface combines a dark cinematic atmosphere inspired by precision aerospace and developer tools with crisp, high-contrast typography and restrained electric-blue lighting. Every surface is solid, structured, and purposeful—designed to help students compare their skills against real industry job descriptions without visual noise or marketing fluff.

## Colors

The palette anchors on deep obsidian and charcoal surfaces (`#080A0E`, `#10141C`, `#171D27`) paired with high-legibility cool-white primary text (`#F5F7FA`) and muted slate secondary text (`#A4ADBA`). Electric blue (`#397BFF` and `#75B7FF`) is reserved strictly for functional focus states, primary actions, active navigation, and data highlights. Status colors (restrained green, muted amber, restrained red) communicate skill-gap severity and readiness states only.

```yaml
colors:
  primary: "#397BFF"
  on-primary: "#080A0E"
  primary-container: "#002C71"
  on-primary-container: "#DAE2FF"
  secondary: "#75B7FF"
  on-secondary: "#080A0E"
  secondary-container: "#003258"
  on-secondary-container: "#D1E4FF"
  surface: "#080A0E"
  surface-container-low: "#10141C"
  surface-container: "#171D27"
  surface-container-high: "#1F2735"
  on-surface: "#F5F7FA"
  on-surface-variant: "#A4ADBA"
  outline: "#2C303D"
  outline-variant: "#1D222C"
  success: "#21C45D"
  on-success: "#080A0E"
  success-container: "#003915"
  on-success-container: "#6BFF8F"
  warning: "#F7BE1D"
  on-warning: "#080A0E"
  warning-container: "#3F2E00"
  on-warning-container: "#FFDF9A"
  error: "#FF5451"
  on-error: "#080A0E"
  error-container: "#68000A"
  on-error-container: "#FFDAD7"
```

## Typography

A dual-sans + monospace pairing balances oversized, architectural display headlines with crisp, scannable analytical UI copy. **Wix Madefor Display** powers display and section headings with tight tracking and commanding weight. **Instrument Sans** handles all body copy, navigation, forms, and dense skill-matrix labels. **Source Code Pro** renders technical metrics, proficiency percentages, and tabular figures with `tabular-nums`.

```yaml
typography:
  display-xl:
    fontFamily: "Wix Madefor Display"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 68px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.75px
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop marketing and application views use a 12-column fluid grid bounded at 1320px (`max-w-[1320px]`) with generous vertical breathing room on landing sections (`section: 96px`) and structured, analytical density inside the student workspace (`sidebar` 248px fixed on desktop, collapsible drawer on tablet/mobile). All spacing tokens sit on a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved exclusively through **tonal surface layering** and crisp **1px neutral hairline borders** (`#2C303D` / `#1D222C`). Surfaces step outward from `#080A0E` (canvas) to `#10141C` (secondary panels and sidebars) to `#171D27` (interactive cards and data tables) to `#1F2735` (elevated popovers and active rows). Glassmorphism (`backdrop-blur`), neon glow blobs, and heavy drop shadows are prohibited.

## Shapes

The shape language is crisp, technical, and architectural. Buttons, inputs, and interactive controls use sharp-yet-refined corners (`6px` / `8px`). Cards and analytical panels use `10px` to `12px` radii. Pill-shaped buttons (`rounded-full` on buttons) are strictly prohibited.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  xl: 16px
```

## Motion & Micro-interaction

Motion is restrained, smooth, and hardware-accelerated (`transform` and `opacity` only). Interactive state transitions respond in 120ms, while 3D hero geometry and connected skill-network nodes rotate slowly and continuously. All animations honor `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, analytical, and encouraging without hype. Speak to engineering students as capable peers. Never use buzzwords like "Unlock your potential", "Transform your journey", "Seamlessly", or "Elevate".
- **Capitalisation:** Hero and major landing headlines use uppercase bold display type as specified in the brief; application headings and UI labels use sentence case or clean title case.
- **Terminology:** Use "Target Role", "Skill Gap", "Proficiency", "Evidence", "Job Description", and "Roadmap". Clearly label all sample or illustrative data as "Illustrative sample".
- **Punctuation:** Avoid em dashes in all website and application copy.
- **Action labels:** Use clear verb phrases ("Build My Career Profile", "Analyze Job Description", "Update Proficiency", "Download PDF Report").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** keep all surfaces solid (`#080A0E`, `#10141C`, `#171D27`) with subtle neutral borders.
- **Do** use electric blue (`#397BFF`, `#75B7FF`) sparingly as a functional accent.
- **Do** distinguish self-reported skills from evidence-supported skills and mark sample data as illustrative.
- **Don't** use purple or purple-to-blue gradients, gradient hero text, gradient-filled buttons, or pill-shaped buttons.
- **Don't** use glassmorphism (`backdrop-blur`), grain textures, colored left-border cards (`border-l-4`), or three generic icon cards in a row.
- **Don't** include fake reviews, fake customer counters, fake placement statistics, fake company endorsements, or badges above the hero headline.
- **Don't** include any college administrator login, admin dashboard, or department-level analytics.
