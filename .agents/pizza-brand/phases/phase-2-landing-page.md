# Phase 2 - Landing Page

> **Prerequisite:** Phase 0 (design tokens applied) complete.  
> **Goal:** Ship the full Awwwards-tier landing page at `/` — cinematic motion, fire palette, zero slop.

---

## 2.1 Design Read (Locked)

```
Reading this as: Premium catering brand landing for event planners + corporate buyers 
in Gujarat, with an Energetic-Editorial dual language, leaning toward Z-Axis Cascade 
hero + Asymmetric Bento + GSAP scroll scenes.

DESIGN_VARIANCE:  9
MOTION_INTENSITY: 9
VISUAL_DENSITY:   3
```

---

## 2.2 Page Architecture (Section Map)

| # | Section | Layout Family | Motion |
|---|---------|---------------|--------|
| Nav | Floating Glass Pill | Fixed island | Blur entrance on load |
| 1 | Hero | Kinetic Type + Scroll-Pinned | GSAP pin, mesh drift, text stagger |
| 2 | Locations Marquee | Kinetic Marquee | CSS marquee-left, reverses on hover |
| 3 | Event Types | Sticky-Stack (GSAP) | Pin + scale-down on scroll |
| 4 | Bento Feature Grid | Asymmetric 4-cell | Motion whileInView stagger |
| 5 | How It Works | Horizontal Pan (GSAP) | Horizontal scroll hijack |
| 6 | Testimonials | Editorial 2-quote | Fade-up on scroll |
| 7 | Final CTA | Editorial Manifesto | Scale reveal |
| Footer | Standard | Single row | Static |

**Rule checks:**
- 7 different layout families used across 8 sections ✅ (>4 required)
- Max 2 eyebrows allowed (7/3 = ceil 3, but we use 0 eyebrows — cleaner) ✅
- Max 1 marquee ✅
- No zigzag alternation anywhere ✅

---

## 2.3 Nav Component

**File:** `src/components/ui/Nav.tsx`

**Visual:** Floating glass pill, detached from top. Logo left, nav links center, phone number right.

```
mt-6 • mx-auto • w-max • rounded-full
backdrop-blur (fixed only) • border border-white/10
bg-background/70 (dark glass)
```

**Behavior:**
- On scroll past 100px: subtle border sharpens (`border-white/16`), background darkens slightly
- Mobile: pill condenses to logo + hamburger only. Hamburger morphs to X on open. Menu expands to screen-filling overlay with staggered nav links.

**Links:** Home · Menu · Events · Book Now (primary CTA pill) · 8141908888

**Component structure:**
```
Nav.tsx (Client Component — scroll listener via useScroll from motion/react)
├── NavDesktop (hidden on mobile)
│   ├── Logo
│   ├── NavLinks (center)
│   └── NavActions (phone + CTA)
└── NavMobile
    ├── Logo
    ├── HamburgerButton (morphs to X)
    └── MobileOverlay (screen-filling, stagger reveal)
```

---

## 2.4 Section 1 — Hero

**File:** `src/components/landing/Hero.tsx` (Client — GSAP + motion)

**Layout:** Full viewport (`min-h-[100dvh]`). Content positioned left-center with a large pizza image floating right with parallax.

```
┌─────────────────────────────────────────────────────┐
│  [Ambient mesh gradient — 3 fire-orange orbs drift]  │
│                                                      │
│  LIVE. FIRE.                [🍕 Pizza image          │
│  NEAPOLITAN.                 with parallax           │
│                              depth effect]           │
│  Handcrafted pizza catering                          │
│  across Gujarat                                      │
│                                                      │
│  [Book Your Event →]  [See the Menu]                 │
│                                                      │
│  📍 Ahmedabad · Nadiad · Anand · Vadodara            │
└─────────────────────────────────────────────────────┘
```

**Animation sequence (GSAP timeline):**
1. t=0ms — Background mesh orbs drift in (CSS animation)
2. t=200ms — "LIVE." fades+slides from `y: 60` to `y: 0` (`--dur-slow`, `--ease-out-expo`)
3. t=350ms — "FIRE." same
4. t=500ms — "NEAPOLITAN." same
5. t=700ms — Sub-text fades in
6. t=850ms — CTAs fade+scale in from `y: 20, scale: 0.97`
7. t=950ms — Location strip fades in
8. t=0ms (parallel) — Pizza image float starts (infinite, CSS `float` keyframe)

**Scroll pin behavior (GSAP ScrollTrigger):**
- Hero is pinned for first 300px of scroll
- As user scrolls: hero content fades out, text blur-up exits
- Next section slides in beneath

**Pizza image:** Generated via `generate_image` tool — professional Neapolitan pizza on dark slate surface, fire/oven in background, shallow depth-of-field photography style.

**Background mesh gradient (CSS only, no JS):**
```css
.hero-mesh {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.hero-mesh::before {
  content: "";
  position: absolute;
  width: 600px; height: 600px;
  top: -100px; left: -100px;
  background: radial-gradient(circle, oklch(0.65 0.22 32 / 0.15) 0%, transparent 70%);
  animation: mesh-drift 12s ease-in-out infinite;
}
.hero-mesh::after {
  content: "";
  position: absolute;
  width: 400px; height: 400px;
  bottom: 0; right: -50px;
  background: radial-gradient(circle, oklch(0.65 0.22 32 / 0.10) 0%, transparent 70%);
  animation: mesh-drift 16s ease-in-out infinite reverse;
}
```

**CTA Button (primary):**
```
"Book Your Event →"
rounded-full • px-8 py-4 • bg-accent • text-background (dark text on orange)
On hover: scale(1.02), shadow-cta glow
On active: scale(0.98), translateY(1px)
Arrow icon nestled in its own circle inside button (button-in-button pattern)
```

---

## 2.5 Section 2 — Locations Marquee

**File:** `src/components/landing/LocationsMarquee.tsx`

**Content:** `AHMEDABAD · NADIAD · ANAND · VADODARA · LIVE PIZZA CATERING ·` (repeated 4x)

**Motion:**
- CSS `animation: marquee-left 20s linear infinite`
- On hover: animation slows to 40s (CSS variable swap via JS)
- Flame emoji `🔥` separates each city (exception to emoji ban: client asked for fire theme)

**Layout:**
```
py-14 • bg-surface • border-y border-border
Overflow hidden • flex with duplicated content strip
Font: Geist Mono • text-sm uppercase tracking-[0.2em] • color: foreground-muted
Accent color on "LIVE PIZZA CATERING" segments
```

---

## 2.6 Section 3 — Event Types (Sticky-Stack)

**File:** `src/components/landing/EventStackSection.tsx` (Client — GSAP)

**4 cards that pin and physically stack as user scrolls:**

```
Card 1 — Corporate Events
Card 2 — Birthday Parties  
Card 3 — Private Gatherings
Card 4 — Wedding Receptions
```

**Card anatomy (each card):**
```
Full viewport height (min-h-[100dvh])
Background: generated image (event photography) with dark overlay gradient
Content bottom-left:
  - Event type label (Geist Mono, small)
  - Large headline ("Where Business Meets Fire")  
  - Short descriptor (≤ 20 words)
  - "Book This Event →" CTA
Right side: guest count range badge
```

**GSAP implementation (canonical skeleton from skill):**
```ts
// Follows skill Section 5.A exactly
// start: "top top" — pin at viewport top
// pinSpacing: false
// scale: 0.92, opacity: 0.55 on exit
// Scrub: true — tied to scroll position
```

**Images (generated):**
1. Corporate: professional outdoor dining setup, city backdrop, dark tone
2. Birthday: vibrant birthday party with pizza, colorful lights
3. Private: intimate dinner party, warm lighting
4. Wedding: elegant outdoor reception, fairy lights, pizza station

---

## 2.7 Section 4 — Bento Feature Grid

**File:** `src/components/landing/BentoGrid.tsx`

**Layout:** 4 cells, CSS Grid, asymmetric. No empty cells.

```
Desktop (lg):
┌──────────────────────┬──────────────┐
│ Cell 1 (col-span-2)  │ Cell 2       │
│ Live Fire Experience │ Unlimited    │
│ [Generated image]    │ Servings     │
│                      │ [Counter]    │
├──────────────────────┼──────────────┤
│ Cell 3               │ Cell 4 (CTA) │
│ Handcrafted Dough    │ 8141908888   │
│ [Texture image]      │ [Call Now →] │
└──────────────────────┴──────────────┘

Mobile (< 768px): Single column stack, all col-span-1
```

**Cell specs:**

**Cell 1 (large, col-span-2):**
- Background: full-bleed generated image (Neapolitan pizza oven with fire)
- Overlay: gradient from transparent to `background/80` at bottom
- Copy: Headline "Live Fire Experience" + 15-word description
- Double-bezel architecture (outer shell + inner core from skill)

**Cell 2:**
- Dark surface (`bg-surface-raised`)
- Large Geist Mono number: `500+` (animated count-up on viewport enter)
- Label: "Events Catered"
- Subtext: "and counting"
- Small fire icon (Phosphor `Flame`)

**Cell 3:**
- Background: generated close-up image of pizza dough being stretched
- Overlay gradient
- Copy: "Handcrafted Dough" + short descriptor

**Cell 4 (interactive CTA):**
- Background: accent orange (`bg-accent`)
- Large phone number: `8141908888` in display weight
- Subtext: "Call to discuss your event"
- Phosphor `Phone` icon, large
- On hover: slight scale up, glow shadow

**Motion (whileInView stagger — skill Section 5.C pattern):**
```ts
// Each cell: initial={{ opacity: 0, y: 32 }}
// whileInView={{ opacity: 1, y: 0 }}
// viewport={{ once: true, amount: 0.2 }}
// transition: delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1]
```

**Bento background diversity check:** Cell 1 (image), Cell 2 (dark surface + number), Cell 3 (image), Cell 4 (accent color) ✅

---

## 2.8 Section 5 — How It Works (Horizontal Pan)

**File:** `src/components/landing/HowItWorks.tsx` (Client — GSAP)

**3 steps, horizontal scroll hijack (skill Section 5.B pattern):**

```
Step 1: "Fill the Form"
Step 2: "We Call & Confirm"  
Step 3: "Pizza at Your Event"
```

**Desktop:** Horizontal pan — user scrolls vertically but content slides left to right.  
**Mobile:** Vertical stack (no pin, no hijack — GSAP disabled below 768px).

**Step card anatomy:**
```
Left: Large step number (01, 02, 03) — Geist Mono, huge, accent-dim color
Center: Icon (Phosphor — CalendarCheck, Phone, Flame)
Right: Headline + short description (≤ 20 words)
Bottom: Connector arrow (hidden on last card)
```

**GSAP config:**
```ts
start: "top top"           // Pin when section top hits viewport top
end: () => `+=${distance}` // Scroll distance = full horizontal travel
pin: true
scrub: 1
invalidateOnRefresh: true
```

---

## 2.9 Section 6 — Testimonials

**File:** `src/components/landing/Testimonials.tsx`

**Layout:** Editorial 2-column — NOT three-equal-cards.

```
┌──────────────────────┬──────────────────────┐
│ Quote 1 (large)      │ Quote 2 (regular)    │
│                      │                      │
│ Large pull-quote     │ Standard quote       │
│ typography style     │ with attribution     │
└──────────────────────┴──────────────────────┘
```

**2 testimonials (realistic names, not "John Doe"):**

```
"The pizza was the highlight of our annual company event. Every single guest 
came back for seconds. Absolutely worth it."
- Devang Rana, Operations Head, AIS Logistics, Ahmedabad

"We ordered for my daughter's birthday. The live setup was magical - 
kids loved watching the pizzas being made fresh."
- Meera Joshi, Anand
```

> [!NOTE]
> Quote max 3 lines. No em-dashes. Attribution: Name, Role/City. Typographic quotes ( " " ).

**Motion:** Fade-up on viewport enter, Quote 1 enters from left, Quote 2 from right.

---

## 2.10 Section 7 — Final CTA Block

**File:** `src/components/landing/BookingCTA.tsx`

**Layout:** Editorial Manifesto — centered, massive type, no asset.

```
                   ────────────────
                   Ready to fire up
                   your next event?
                   
           [Book Your Event Now →]
           
     Ahmedabad · Nadiad · Anand · Vadodara
```

**Motion:** Scale reveal — section enters with `scale: 0.95, opacity: 0` resolving to `scale: 1, opacity: 1` over 800ms with the `--ease-out-expo` curve.

---

## 2.11 Footer

**File:** `src/components/ui/Footer.tsx`

**Layout:** 3-column grid.

```
Column 1: Brand logo + tagline
Column 2: Quick links (Book, Menu, Events, Contact)
Column 3: Contact (phone, email, cities list)

Bottom bar: Copyright line + "Built with 🍕 in Gujarat"
```

---

## 2.12 Complete File List for this Phase

| Action | File |
|--------|------|
| MODIFY | `apps/web/src/routes/index.tsx` |
| NEW | `apps/web/src/components/ui/Nav.tsx` |
| NEW | `apps/web/src/components/ui/Footer.tsx` |
| NEW | `apps/web/src/components/landing/Hero.tsx` |
| NEW | `apps/web/src/components/landing/LocationsMarquee.tsx` |
| NEW | `apps/web/src/components/landing/EventStackSection.tsx` |
| NEW | `apps/web/src/components/landing/BentoGrid.tsx` |
| NEW | `apps/web/src/components/landing/HowItWorks.tsx` |
| NEW | `apps/web/src/components/landing/Testimonials.tsx` |
| NEW | `apps/web/src/components/landing/BookingCTA.tsx` |
| GENERATE | Hero pizza image (generate_image tool) |
| GENERATE | Event type images x4 (Corporate, Birthday, Private, Wedding) |
| GENERATE | Pizza dough close-up image |
| GENERATE | Pizza oven fire image |

---

## 2.13 Dependencies to Install

```bash
bun add gsap                        # GSAP for ScrollTrigger scenes
bun add @phosphor-icons/react       # Icon library
bun add @fontsource-variable/plus-jakarta-sans
bun add @fontsource/geist-mono
```

---

## 2.14 Route File (`routes/index.tsx`)

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "~/components/ui/Nav";
import { Footer } from "~/components/ui/Footer";
import { Hero } from "~/components/landing/Hero";
import { LocationsMarquee } from "~/components/landing/LocationsMarquee";
import { EventStackSection } from "~/components/landing/EventStackSection";
import { BentoGrid } from "~/components/landing/BentoGrid";
import { HowItWorks } from "~/components/landing/HowItWorks";
import { Testimonials } from "~/components/landing/Testimonials";
import { BookingCTA } from "~/components/landing/BookingCTA";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <main className="bg-background text-foreground">
      <Nav />
      <Hero />
      <LocationsMarquee />
      <EventStackSection />
      <BentoGrid />
      <HowItWorks />
      <Testimonials />
      <BookingCTA />
      <Footer />
    </main>
  );
}
```

---

## 2.15 SEO (Head tags)

```tsx
// In __root.tsx or route meta:
export const head = {
  title: "Live Neapolitan Pizza Catering | Ahmedabad, Nadiad, Anand, Vadodara",
  meta: [
    { name: "description", content: "Handcrafted live Neapolitan pizza catering for corporate events, birthdays, and private parties across Ahmedabad, Nadiad, Anand, and Vadodara. Call 8141908888 to book." },
    { name: "og:title", content: "Live Fire Pizza Catering - Gujarat" },
    { name: "og:description", content: "Premium live pizza catering for your events." },
    { property: "og:type", content: "website" },
  ],
};
```

---

## 2.16 Verification Checklist

- [ ] All 7 sections render at 1440px desktop
- [ ] Floating nav glass pill is visible and doesn't block content
- [ ] GSAP sticky-stack pins/unpins correctly for all 4 event cards
- [ ] GSAP horizontal pan scrolls exactly 3 steps (not 2.5, not 3.5)
- [ ] Marquee loops seamlessly (no gap/jump at seam)
- [ ] Bento grid — no empty cells, 4 cells with visual variation
- [ ] Hero: headline max 2 lines at desktop, CTA visible without scroll
- [ ] No em-dashes visible anywhere
- [ ] All motion uses `transform` + `opacity` only (check DevTools animation panel)
- [ ] `prefers-reduced-motion: reduce` collapses GSAP animations (useReducedMotion)
- [ ] Mobile at 375px: all sections single-column, rotations removed
- [ ] Navigation renders on one line at desktop (height ≤ 72px)
- [ ] No three equal feature cards anywhere
- [ ] Zero eyebrows on any section (opted for zero — cleaner than 3-max)
- [ ] Hero top padding ≤ `pt-24`
- [ ] Generated images load without layout shift (dimensions reserved)

---

**Previous:** [Phase 1 - Database](phase-1-database.md)  
**Next:** [Phase 3 - Booking Flow](phase-3-booking-flow.md)
