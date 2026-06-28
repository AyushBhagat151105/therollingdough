# Phase 3 - Booking Flow

> **Prerequisite:** Phase 1 (database) and Phase 2 (landing page Nav/Footer) complete.  
> **Goal:** A premium 4-step booking form at `/book` that collects event details, creates a DB record, and triggers owner notification.

---

## 3.1 Route Structure

```
/book          → Multi-step booking form
/book/success  → Confirmation page after submission
```

---

## 3.2 Form Architecture

**4 steps, single-page (no full page navigation between steps):**

```
Step 1 ─── Event Details
           (type, date, time, guests, city, package)

Step 2 ─── Contact Info
           (name, email, phone)

Step 3 ─── Venue & Extras
           (venue address, special requests)

Step 4 ─── Review & Confirm
           (summary of all fields, submit button)
```

**State management:** Zustand store persisted across steps (not React state, which gets lost on remount).

**Validation:** Per-step with Zod (schemas from Phase 1). User can't proceed to next step until current step validates.

---

## 3.3 Zustand Store — `src/stores/booking-store.ts`

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CreateBookingInput } from "~/lib/schemas/booking";

type BookingStep = 1 | 2 | 3 | 4;

type BookingStore = {
  currentStep: BookingStep;
  formData: Partial<CreateBookingInput>;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setStep:       (step: BookingStep) => void;
  nextStep:      () => void;
  prevStep:      () => void;
  updateFormData:(data: Partial<CreateBookingInput>) => void;
  setSubmitting: (val: boolean) => void;
  setError:      (msg: string | null) => void;
  reset:         () => void;
};

const initialState = {
  currentStep:  1 as BookingStep,
  formData:     {},
  isSubmitting: false,
  error:        null,
};

export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setStep:   (step) => set({ currentStep: step }),
      nextStep:  () => set(s => ({ currentStep: Math.min(4, s.currentStep + 1) as BookingStep })),
      prevStep:  () => set(s => ({ currentStep: Math.max(1, s.currentStep - 1) as BookingStep })),
      updateFormData: (data) => set(s => ({ formData: { ...s.formData, ...data } })),
      setSubmitting:  (val) => set({ isSubmitting: val }),
      setError:       (msg) => set({ error: msg }),
      reset:          () => set(initialState),
    }),
    {
      name: "pizza-booking-draft",
      // Only persist formData (not UI state like isSubmitting)
      partialize: (s) => ({ formData: s.formData, currentStep: s.currentStep }),
    }
  )
);
```

---

## 3.4 Server Function — `src/functions/bookings.ts`

```ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db } from "@therollingdough/db";
import { createBookingSchema, updateBookingStatusSchema } from "~/lib/schemas/booking";
import { sendOwnerNotification, sendCustomerConfirmation, sendCustomerRejection } from "./notifications";

// ── Create Booking (public) ──────────────────────────────────────
export const createBooking = createServerFn({ method: "POST" })
  .validator(createBookingSchema)
  .handler(async ({ data }) => {
    const booking = await db.booking.create({
      data: {
        ...data,
        eventDate: new Date(`${data.eventDate}T${data.eventTime}:00`),
      },
    });

    // Fire-and-forget: notify owner
    sendOwnerNotification(booking).catch(console.error);

    return { success: true, bookingId: booking.id };
  });

// ── Get All Bookings (owner only) ───────────────────────────────
export const getBookings = createServerFn({ method: "GET" })
  .validator(z.object({
    status: z.enum(["ALL", "PENDING", "ACCEPTED", "REJECTED", "CANCELLED"]).default("ALL"),
    city:   z.enum(["ALL", "AHMEDABAD", "NADIAD", "ANAND", "VADODARA"]).default("ALL"),
    page:   z.number().int().min(1).default(1),
    limit:  z.number().int().min(1).max(50).default(20),
  }))
  .handler(async ({ data, context }) => {
    // Auth guard handled in middleware — see Phase 6

    const where = {
      ...(data.status !== "ALL" ? { status: data.status } : {}),
      ...(data.city   !== "ALL" ? { city:   data.city   } : {}),
    };

    const [bookings, total] = await Promise.all([
      db.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip:  (data.page - 1) * data.limit,
        take:  data.limit,
      }),
      db.booking.count({ where }),
    ]);

    return { bookings, total, page: data.page, limit: data.limit };
  });

// ── Get Single Booking (owner only) ─────────────────────────────
export const getBooking = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().cuid() }))
  .handler(async ({ data }) => {
    const booking = await db.booking.findUnique({ where: { id: data.id } });
    if (!booking) throw new Error("Booking not found");
    return booking;
  });

// ── Update Booking Status (owner only) ──────────────────────────
export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator(updateBookingStatusSchema)
  .handler(async ({ data }) => {
    const booking = await db.booking.update({
      where: { id: data.bookingId },
      data:  {
        status:    data.status,
        ownerNote: data.ownerNote,
        ...(data.status === "ACCEPTED" ? { customerConfirmedAt: new Date() } : {}),
        ...(data.status === "REJECTED" ? { customerRejectedAt:  new Date() } : {}),
      },
    });

    // Send appropriate notification
    if (data.status === "ACCEPTED") {
      await sendCustomerConfirmation(booking);
    } else if (data.status === "REJECTED") {
      await sendCustomerRejection(booking);
    }

    return { success: true, booking };
  });

// ── Dashboard Stats (owner only) ─────────────────────────────────
export const getBookingStats = createServerFn({ method: "GET" })
  .handler(async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, pending, accepted, rejected, todayCount] = await Promise.all([
      db.booking.count(),
      db.booking.count({ where: { status: "PENDING" } }),
      db.booking.count({ where: { status: "ACCEPTED" } }),
      db.booking.count({ where: { status: "REJECTED" } }),
      db.booking.count({ where: { createdAt: { gte: today } } }),
    ]);

    return { total, pending, accepted, rejected, today: todayCount };
  });
```

---

## 3.5 Step Indicator Component — `src/components/booking/StepIndicator.tsx`

**Visual:**
```
●━━━━━○━━━━━○━━━━━○
1     2     3     4

Step labels below each circle:
Event · Contact · Venue · Review
```

**Motion:** Active step scales up (`scale-110`), completed steps show checkmark icon and get accent color. Transition uses `--ease-premium` 300ms.

```tsx
const steps = [
  { n: 1, label: "Event" },
  { n: 2, label: "Contact" },
  { n: 3, label: "Venue" },
  { n: 4, label: "Review" },
];
```

---

## 3.6 Step 1 — Event Details (`src/components/booking/steps/EventStep.tsx`)

**Fields:**
```
Event Type     → Select (Custom styled, not browser default)
               Options: Corporate Event / Birthday Party / Private Gathering
                        Wedding Reception / Anniversary / Other

Event Date     → Date picker (HTML input type="date", styled)
               Min: tomorrow. No past dates.
               
Event Time     → Time select
               Options: 12:00 PM, 1:00 PM ... 10:00 PM (hourly)

Guest Count    → Number input with +/- stepper buttons
               Min: 20, Max: 2000. Steps of 10.

City           → Card-select (4 option cards, not a dropdown)
               AHMEDABAD / NADIAD / ANAND / VADODARA
               Each card: city name + Phosphor MapPin icon

Package        → 3 option cards (large, visual)
               Classic Feast / Premium Fire / Unlimited Blaze
               Each: name, price tier, description, check on select
```

**Validation (on "Next" click):**
- All fields required
- Date must be future date
- Guest count ≥ 20

---

## 3.7 Step 2 — Contact Info (`src/components/booking/steps/ContactStep.tsx`)

**Fields:**
```
Full Name      → Text input
               Placeholder: "Rajesh Patel" (NOT "John Doe")

Email Address  → Email input
               Real-time format validation

Phone Number   → Tel input
               Indian number format validation (10 digits, starts 6-9)
               Auto-formats as: XXXXX XXXXX
```

**UX Details:**
- Label ABOVE input (not placeholder-as-label)
- Error text BELOW input in destructive color
- No placeholder-as-label anywhere

---

## 3.8 Step 3 — Venue & Extras (`src/components/booking/steps/VenueStep.tsx`)

**Fields:**
```
Venue Address  → Textarea (4 rows)
               "Full venue address including landmark, area, city"
               Min 10 chars.

Special Requests → Textarea (3 rows, optional)
               "Dietary restrictions, theme preferences, timing notes..."
               Max 1000 chars. Character counter shown.
```

---

## 3.9 Step 4 — Review & Confirm (`src/components/booking/steps/ReviewStep.tsx`)

**Visual:** Full summary of all entered data in a clean card layout.

```
┌─────────────────────────────────────────┐
│ Event Details                           │
│ Type: Corporate Event                   │
│ Date: 15 July 2026, 6:00 PM             │
│ Guests: 150 people                      │
│ City: Ahmedabad                         │
│ Package: Premium Fire                   │
├─────────────────────────────────────────┤
│ Contact Info                            │
│ Name: Rahul Mehta                       │
│ Email: rahul.mehta@example.com          │
│ Phone: 98765 43210                      │
├─────────────────────────────────────────┤
│ Venue                                   │
│ Prahaladnagar Corporate Park...         │
└─────────────────────────────────────────┘

[Edit] links next to each section header → jumps back to that step

[✓ Submit Booking Request]
```

**Submit state:**
- On click: button shows spinner, text changes to "Sending..."
- On success: redirects to `/book/success`
- On error: shows toast + inline error message

---

## 3.10 Success Page — `src/routes/book.success.tsx`

```
┌─────────────────────────────────────────┐
│          ✓ (animated checkmark)         │
│                                         │
│    Booking Request Received!            │
│                                         │
│  We'll call you within 24 hours         │
│  to confirm your event details.         │
│                                         │
│  Reference: #BK-2026-XXXX              │
│  (booking ID, truncated)                │
│                                         │
│  [←  Back to Home]                     │
└─────────────────────────────────────────┘
```

**Motion:** Checkmark draws itself with SVG stroke animation (Animated SVG Line Drawing pattern). Scale pop on the check circle. Text fades in with stagger.

---

## 3.11 Route File — `src/routes/book.tsx`

```tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Nav } from "~/components/ui/Nav";
import { BookingForm } from "~/components/booking/BookingForm";

export const Route = createFileRoute("/book")({
  component: BookPage,
});

function BookPage() {
  return (
    <main className="min-h-[100dvh] bg-background">
      <Nav />
      <section className="max-w-[1400px] mx-auto px-6 pt-32 pb-24">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2">
            Book Your Event
          </h1>
          <p className="text-foreground-muted mb-12">
            Fill in the details below and we'll get back to you within 24 hours.
          </p>
          <BookingForm />
        </div>
      </section>
    </main>
  );
}
```

---

## 3.12 Booking Form Orchestrator — `src/components/booking/BookingForm.tsx`

```tsx
"use client";
import { useBookingStore } from "~/stores/booking-store";
import { StepIndicator } from "./StepIndicator";
import { EventStep }   from "./steps/EventStep";
import { ContactStep } from "./steps/ContactStep";
import { VenueStep }   from "./steps/VenueStep";
import { ReviewStep }  from "./steps/ReviewStep";
import { AnimatePresence, motion } from "motion/react";

export function BookingForm() {
  const { currentStep } = useBookingStore();

  const steps = {
    1: <EventStep />,
    2: <ContactStep />,
    3: <VenueStep />,
    4: <ReviewStep />,
  };

  return (
    <div>
      <StepIndicator currentStep={currentStep} />
      <div className="mt-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            {steps[currentStep]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
```

---

## 3.13 UI Design Details (Form)

**Input styling:**
```css
/* Inputs: dark surface, accent ring on focus, NO generic gray border */
input, textarea, select {
  background:     var(--color-surface);
  border:         1px solid var(--color-border);
  border-radius:  var(--radius-md);
  color:          var(--color-foreground);
  padding:        0.75rem 1rem;
}
input:focus {
  border-color:   var(--color-accent);
  box-shadow:     0 0 0 3px oklch(0.65 0.22 32 / 0.15);
  outline:        none;
}
```

**City card select:**
```css
/* 4 city cards in a 2x2 grid */
.city-card {
  border:         1px solid var(--color-border);
  border-radius:  var(--radius-lg);
  padding:        1rem;
  cursor:         pointer;
  transition:     all 200ms var(--ease-premium);
}
.city-card[data-selected="true"] {
  border-color:   var(--color-accent);
  background:     oklch(0.65 0.22 32 / 0.08);
  box-shadow:     0 0 0 1px var(--color-accent);
}
```

**Nav/Prev buttons:**
```
Prev: ghost style — border border-border, transparent bg
Next: primary pill — bg-accent, dark text, arrow icon in circle
```

---

## 3.14 Complete File List

| Action | File |
|--------|------|
| NEW | `apps/web/src/routes/book.tsx` |
| NEW | `apps/web/src/routes/book.success.tsx` |
| NEW | `apps/web/src/stores/booking-store.ts` |
| NEW | `apps/web/src/functions/bookings.ts` |
| NEW | `apps/web/src/lib/schemas/booking.ts` |
| NEW | `apps/web/src/lib/booking-labels.ts` |
| NEW | `apps/web/src/components/booking/BookingForm.tsx` |
| NEW | `apps/web/src/components/booking/StepIndicator.tsx` |
| NEW | `apps/web/src/components/booking/steps/EventStep.tsx` |
| NEW | `apps/web/src/components/booking/steps/ContactStep.tsx` |
| NEW | `apps/web/src/components/booking/steps/VenueStep.tsx` |
| NEW | `apps/web/src/components/booking/steps/ReviewStep.tsx` |

---

## 3.15 Verification Checklist

- [ ] Step 1 → 2 → 3 → 4 navigation works, step indicator updates
- [ ] Back button returns to previous step with data preserved
- [ ] Zustand persists form data across browser refresh (localStorage)
- [ ] Step 1: invalid date (past) shows error, blocks Next
- [ ] Step 2: invalid phone (< 10 digits) shows error
- [ ] Step 2: invalid email shows error
- [ ] Step 4: "Edit" links jump to correct step
- [ ] Submit creates a Booking row in DB (verify in `bun db:studio`)
- [ ] Submit redirects to `/book/success`
- [ ] Success page shows booking reference ID
- [ ] Mobile: all steps render correctly at 375px
- [ ] Form inputs have visible labels above (no placeholder-as-label)
- [ ] Focus rings visible on inputs (accessibility)
- [ ] Step transition animation: slide right on next, slide left on back

---

**Previous:** [Phase 2 - Landing Page](phase-2-landing-page.md)  
**Next:** [Phase 4 - Owner Dashboard](phase-4-dashboard.md)
