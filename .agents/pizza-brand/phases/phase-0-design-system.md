# Phase 0 - Design System & Tokens

> **Review this first.** Every other phase inherits from this. If colors, fonts, or motion specs change here, they ripple everywhere.

---

## 0.1 Brand Identity Brief

| Property | Value |
|----------|-------|
| Brand name | (the rolling dough — owner to confirm, fallback: "Forno") |
| Tagline | Live. Fire. Neapolitan. |
| Sub-tagline | Handcrafted · Fresh · Unlimited |
| Phone | 8141908888 |
| Events | Corporate · Birthdays · Private Events |
| Cities | Ahmedabad · Nadiad · Anand · Vadodara |

---

## 0.2 Vibe & Aesthetic Direction

**Archetype selected:** Editorial Luxury + Energetic

Why:
- This is a **premium food experience**, not a quick-service restaurant. The page should feel like a magazine spread for a high-end catering brand.
- But it also needs **energy** — fire, live cooking, celebration. So the motion is bold, fast, dramatic.
- The result: dark editorial base + hot accent + cinematic scroll animations.

**Anti-patterns blocked (from skills):**
- ❌ No warm beige/cream backgrounds (the banned "artisan-default" palette)
- ❌ No brass/oxblood/ochre accents
- ❌ No AI-purple gradients
- ❌ No generic pizza-red (#FF0000 family)
- ❌ No Inter font
- ❌ No three equal horizontal feature cards
- ❌ No em-dashes anywhere

---

## 0.3 Color Palette

### Primary Palette (OKLCH — perceptually uniform, dark-mode safe)

```css
/* ── Base ─────────────────────────────────────── */
--color-background:      oklch(0.08  0.005  40);   /* Deep charcoal-black, not pure black */
--color-surface:         oklch(0.12  0.006  38);   /* Slightly lifted card surface */
--color-surface-raised:  oklch(0.16  0.007  36);   /* Hover / elevated state */

/* ── Foreground ───────────────────────────────── */
--color-foreground:      oklch(0.96  0.005  60);   /* Warm off-white (not pure #FFF) */
--color-foreground-muted:oklch(0.60  0.008  50);   /* Secondary text */
--color-foreground-faint:oklch(0.35  0.005  45);   /* Disabled / placeholder */

/* ── Accent (Fire Orange — the ONE accent color) ─ */
--color-accent:          oklch(0.65  0.22   32);   /* Fire orange. Used on CTAs, highlights */
--color-accent-bright:   oklch(0.72  0.20   28);   /* Hover state — slightly lighter */
--color-accent-dim:      oklch(0.50  0.18   35);   /* Pressed / loading state */
--color-accent-glow:     oklch(0.65  0.22   32 / 0.18); /* Subtle glow shadow */

/* ── Borders ──────────────────────────────────── */
--color-border:          oklch(1 0 0 / 0.08);      /* Hairline on dark surface */
--color-border-strong:   oklch(1 0 0 / 0.16);      /* Emphasized border */
```

### Semantic Mapping (overrides `index.css` shadcn tokens)

```css
:root {
  /* Map brand tokens to shadcn semantic vars */
  --background:             var(--color-background);
  --foreground:             var(--color-foreground);
  --card:                   var(--color-surface);
  --card-foreground:        var(--color-foreground);
  --primary:                var(--color-accent);
  --primary-foreground:     oklch(0.08 0.005 40);  /* Dark text on orange button */
  --muted:                  var(--color-surface-raised);
  --muted-foreground:       var(--color-foreground-muted);
  --border:                 var(--color-border);
  --ring:                   var(--color-accent);
  --radius:                 0.75rem;               /* Base radius — 12px */
}
```

> [!IMPORTANT]
> There is NO light mode for this brand. The design is **dark-only**. Dark culinary photography reads as premium. Light mode would break the editorial feel. The `prefers-color-scheme: light` still resolves to the dark theme.

---

## 0.4 Typography

### Font Stack

| Role | Font | Source |
|------|------|--------|
| Display / headings | **Plus Jakarta Sans** | Google Fonts (variable) |
| Body text | **Plus Jakarta Sans** | Same — lighter weight |
| Accent numbers & labels | **Geist Mono** | Google Fonts |

### Loading Strategy

```css
/* In index.css — self-hosted via @fontsource */
/* Install: bun add @fontsource-variable/plus-jakarta-sans @fontsource/geist-mono */

@import "@fontsource-variable/plus-jakarta-sans";
@import "@fontsource/geist-mono/400.css";

@theme inline {
  --font-display: "Plus Jakarta Sans Variable", system-ui, sans-serif;
  --font-body:    "Plus Jakarta Sans Variable", system-ui, sans-serif;
  --font-mono:    "Geist Mono", "Fira Code", monospace;
}
```

### Scale

```
Hero headline:    clamp(3.5rem, 8vw, 7rem)   — weight 800, tracking -0.03em
Section headline: clamp(2rem, 5vw, 3.5rem)   — weight 700, tracking -0.02em
Card headline:    1.5rem                      — weight 600, tracking -0.01em
Body large:       1.125rem / line-height 1.7  — weight 400
Body:             1rem / line-height 1.65     — weight 400
Label/eyebrow:    0.6875rem UPPERCASE         — Geist Mono, tracking 0.16em
Caption:          0.8125rem                   — weight 400, muted color
```

---

## 0.5 Corner Radius System (LOCKED)

**One system, applied everywhere.**

| Token | Value | Used for |
|-------|-------|---------|
| `--radius-sm` | `6px` | Badges, tags, status pills |
| `--radius-md` | `12px` | Input fields, small cards |
| `--radius-lg` | `20px` | Feature cards, panels |
| `--radius-xl` | `28px` | Bento cells, large containers |
| `--radius-full` | `9999px` | CTA buttons, nav pill, avatar |

> [!IMPORTANT]
> Buttons = `--radius-full` (pill). Cards = `--radius-xl` or `--radius-lg`. Inputs = `--radius-md`. No mixing.

---

## 0.6 Spacing System

```css
/* Section vertical padding — the layout BREATHES heavily */
--space-section-lg:   9rem;    /* Hero, major sections: py-36 */
--space-section-md:   6rem;    /* Standard sections: py-24 */
--space-section-sm:   3.5rem;  /* Tight transitions: py-14 */

/* Component gaps */
--space-gap-lg:       2rem;    /* Between cards: gap-8 */
--space-gap-md:       1.5rem;  /* Within cards: gap-6 */
--space-gap-sm:       0.75rem; /* Tight groups: gap-3 */

/* Page container */
--max-width-content:  1400px;  /* max-w-[1400px] mx-auto */
--page-padding-x:     1.5rem;  /* px-6 on mobile */
```

---

## 0.7 Shadow System

```css
/* Tinted toward the accent color — NO pure black shadows */
--shadow-card:    0 2px 8px oklch(0 0 0 / 0.4), 0 0 0 1px oklch(1 0 0 / 0.06);
--shadow-hover:   0 8px 32px oklch(0 0 0 / 0.5), 0 0 0 1px oklch(1 0 0 / 0.1);
--shadow-cta:     0 0 32px oklch(0.65 0.22 32 / 0.35);  /* Fire glow on primary CTA */
--shadow-modal:   0 24px 80px oklch(0 0 0 / 0.7);
```

---

## 0.8 Motion System

**Personality:** Energetic with Premium control.

### Signature Easing Curves

```css
/* Signature easing — used in 80% of animations */
--ease-out-expo:    cubic-bezier(0.19, 1, 0.22, 1);   /* Hero entrances, dramatic reveals */
--ease-premium:     cubic-bezier(0.4, 0, 0.2, 1);     /* Card transitions, smooth state changes */
--ease-spring-out:  cubic-bezier(0.175, 0.885, 0.32, 1.275); /* CTA hover, playful overshoots */
--ease-in-swift:    cubic-bezier(0.4, 0, 1, 1);       /* Exit animations */
```

### Duration Palette

| Name | Duration | Used for |
|------|----------|---------|
| `--dur-instant` | `80ms` | Tooltip, micro-feedback |
| `--dur-quick` | `150ms` | Button press, toggle |
| `--dur-standard` | `350ms` | Card enter/exit, modal |
| `--dur-slow` | `600ms` | Section transitions, hero |
| `--dur-dramatic` | `900ms` | Full-page reveals |

### Motion Layers (applied to every animated element)

1. **Primary** — the main element (card, headline)
2. **Secondary** — supporting detail (shadow, icon shift 2px)
3. **Ambient** — background life (gradient pulse, subtle orb drift)

### Custom Keyframes

```css
@keyframes flame-pulse {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50%       { opacity: 1;   transform: scale(1.04); }
}

@keyframes marquee-left {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

@keyframes marquee-left-hover {
  from { transform: translateX(-50%); }
  to   { transform: translateX(0); }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-10px); }
}

@keyframes mesh-drift {
  0%   { transform: translate(0, 0) scale(1); }
  33%  { transform: translate(20px, -15px) scale(1.05); }
  66%  { transform: translate(-15px, 20px) scale(0.98); }
  100% { transform: translate(0, 0) scale(1); }
}
```

### Reduced Motion (mandatory)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 0.9 Z-Index Scale (documented, no arbitrary values)

```ts
// src/lib/z-index.ts
export const Z = {
  background:  0,
  base:        1,
  card:        10,
  sticky:      20,
  dropdown:    30,
  modal:       40,
  nav:         50,
  toast:       60,
  grain:       70,   // grain overlay always on top, pointer-events-none
} as const;
```

---

## 0.10 Icon Library

**One family only:** `@phosphor-icons/react` — Light weight variant (stroke-width ~1.5)

```bash
bun add @phosphor-icons/react
```

Used icons: `Phone`, `MapPin`, `CalendarCheck`, `Users`, `CheckCircle`, `XCircle`, `Clock`, `Flame`, `ArrowRight`, `Star`, `Envelope`

No Lucide. No FontAwesome. No hand-rolled SVG paths.

---

## 0.11 Complete `index.css` (Output)

```css
/* ── Imports ──────────────────────────────────────────────────── */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/plus-jakarta-sans";
@import "@fontsource/geist-mono/400.css";

/* ── Dark-only theme variant ─────────────────────────────────── */
@custom-variant dark (&:is(.dark *));

/* ── Brand Tokens ────────────────────────────────────────────── */
:root {
  /* Surfaces */
  --color-background:       oklch(0.08  0.005  40);
  --color-surface:          oklch(0.12  0.006  38);
  --color-surface-raised:   oklch(0.16  0.007  36);

  /* Text */
  --color-foreground:       oklch(0.96  0.005  60);
  --color-foreground-muted: oklch(0.60  0.008  50);
  --color-foreground-faint: oklch(0.35  0.005  45);

  /* Accent */
  --color-accent:           oklch(0.65  0.22   32);
  --color-accent-bright:    oklch(0.72  0.20   28);
  --color-accent-dim:       oklch(0.50  0.18   35);
  --color-accent-glow:      oklch(0.65  0.22   32 / 0.18);

  /* Borders */
  --color-border:           oklch(1 0 0 / 0.08);
  --color-border-strong:    oklch(1 0 0 / 0.16);

  /* Shadcn semantic overrides */
  --background:             var(--color-background);
  --foreground:             var(--color-foreground);
  --card:                   var(--color-surface);
  --card-foreground:        var(--color-foreground);
  --popover:                var(--color-surface);
  --popover-foreground:     var(--color-foreground);
  --primary:                var(--color-accent);
  --primary-foreground:     oklch(0.08 0.005 40);
  --secondary:              var(--color-surface-raised);
  --secondary-foreground:   var(--color-foreground);
  --muted:                  var(--color-surface-raised);
  --muted-foreground:       var(--color-foreground-muted);
  --accent:                 var(--color-surface-raised);
  --accent-foreground:      var(--color-foreground);
  --destructive:            oklch(0.60 0.22 25);
  --border:                 var(--color-border);
  --input:                  var(--color-border);
  --ring:                   var(--color-accent);

  /* Radius */
  --radius: 0.75rem;

  /* Shadows */
  --shadow-card:   0 2px 8px oklch(0 0 0 / 0.4), 0 0 0 1px oklch(1 0 0 / 0.06);
  --shadow-hover:  0 8px 32px oklch(0 0 0 / 0.5), 0 0 0 1px oklch(1 0 0 / 0.1);
  --shadow-cta:    0 0 32px oklch(0.65 0.22 32 / 0.35);
  --shadow-modal:  0 24px 80px oklch(0 0 0 / 0.7);
}

/* ── No light mode. Always dark. ─────────────────────────────── */
html { color-scheme: dark; }

/* ── Theme inline (Tailwind v4 token bridge) ─────────────────── */
@theme inline {
  --font-sans:  "Plus Jakarta Sans Variable", system-ui, sans-serif;
  --font-mono:  "Geist Mono", "Fira Code", monospace;

  --color-background:        var(--color-background);
  --color-foreground:        var(--color-foreground);
  --color-surface:           var(--color-surface);
  --color-surface-raised:    var(--color-surface-raised);
  --color-accent:            var(--color-accent);
  --color-accent-bright:     var(--color-accent-bright);
  --color-accent-dim:        var(--color-accent-dim);
  --color-foreground-muted:  var(--color-foreground-muted);
  --color-border:            var(--color-border);
  --color-border-strong:     var(--color-border-strong);

  --radius-sm:   6px;
  --radius-md:   12px;
  --radius-lg:   20px;
  --radius-xl:   28px;
  --radius-full: 9999px;
}

/* ── Base layer ──────────────────────────────────────────────── */
@layer base {
  * { @apply border-border outline-ring/50; }

  html {
    @apply font-sans bg-background text-foreground;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }

  body {
    @apply bg-background text-foreground antialiased;
    text-rendering: optimizeLegibility;
  }

  ::selection {
    background: oklch(0.65 0.22 32 / 0.3);
    color: oklch(0.96 0.005 60);
  }
}

/* ── Keyframes ───────────────────────────────────────────────── */
@keyframes flame-pulse {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50%       { opacity: 1;   transform: scale(1.04); }
}
@keyframes marquee-left {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-10px); }
}
@keyframes mesh-drift {
  0%   { transform: translate(0, 0) scale(1); }
  33%  { transform: translate(20px, -15px) scale(1.05); }
  66%  { transform: translate(-15px, 20px) scale(0.98); }
  100% { transform: translate(0, 0) scale(1); }
}

/* ── Reduced motion ──────────────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 0.12 Files to Create / Modify in this Phase

| Action | File | Notes |
|--------|------|-------|
| MODIFY | `apps/web/src/index.css` | Full replacement with brand tokens |
| NEW | `apps/web/src/lib/z-index.ts` | Z-index constants |
| NEW | `apps/web/src/lib/cn.ts` | `clsx` + `tailwind-merge` util (if not exists) |
| INSTALL | `@fontsource-variable/plus-jakarta-sans` | bun add |
| INSTALL | `@fontsource/geist-mono` | bun add |
| INSTALL | `@phosphor-icons/react` | bun add |
| INSTALL | `gsap` | bun add (for scroll animations) |

---

## 0.13 Verification Checklist

- [ ] `bun dev` starts with no errors
- [ ] Background is deep charcoal (not white, not pure black)
- [ ] Accent color is fire-orange (not red, not purple)
- [ ] Font is Plus Jakarta Sans (check DevTools → Computed → font-family)
- [ ] `prefers-reduced-motion` collapses animations (test in Chrome DevTools → Rendering)
- [ ] No `--` shadcn default grays bleeding through (check `:root` in DevTools)
- [ ] Z-index file exports all constants

---

**Next:** [Phase 1 - Database Schema](phase-1-database.md)
