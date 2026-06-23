# 🍕 Pizza Catering Brand - Build Plan

**Brand:** Live Neapolitan Pizza Catering  
**Contact:** 8141908888  
**Locations:** Ahmedabad · Nadiad · Anand · Vadodara  
**Stack:** TanStack Start · Tailwind v4 · Prisma · Better Auth · Resend · Zustand

---

## Phase Index

| # | Phase | File | Status |
|---|-------|------|--------|
| 0 | Design System & Tokens | [phases/phase-0-design-system.md](phases/phase-0-design-system.md) | 📋 Draft |
| 1 | Database Schema | [phases/phase-1-database.md](phases/phase-1-database.md) | 📋 Draft |
| 2 | Landing Page | [phases/phase-2-landing-page.md](phases/phase-2-landing-page.md) | 📋 Draft |
| 3 | Booking Flow | [phases/phase-3-booking-flow.md](phases/phase-3-booking-flow.md) | 📋 Draft |
| 4 | Owner Dashboard | [phases/phase-4-dashboard.md](phases/phase-4-dashboard.md) | 📋 Draft |
| 5 | Notifications (Email + WhatsApp) | [phases/phase-5-notifications.md](phases/phase-5-notifications.md) | 📋 Draft |
| 6 | Auth & Route Protection | [phases/phase-6-auth.md](phases/phase-6-auth.md) | 📋 Draft |

---

## Key Decisions Locked

- **Palette:** Deep charcoal `oklch(0.08 0.005 40)` + Fire orange `oklch(0.65 0.22 32)` + Warm off-white `oklch(0.96 0.005 60)`
- **Font:** Plus Jakarta Sans (headings) + Geist Mono (accents/numbers)
- **Motion Personality:** Energetic → `ease-out-expo`, spring physics on CTAs
- **Layout:** Sticky-Stack hero → Kinetic Marquee → Bento Grid → Horizontal Pan
- **Animation lib:** GSAP + ScrollTrigger (scroll scenes) + `motion/react` (UI states)

## Decisions Pending User Confirmation

- [ ] WhatsApp method (Twilio API vs `wa.me` deep-link)
- [ ] Dashboard auth (hardcoded admin vs sign-up)
- [ ] Payment (enquiry only vs Razorpay advance)
- [ ] Booking confirmation flow (assumed: customer books → owner email → owner accepts → customer email+WA)
