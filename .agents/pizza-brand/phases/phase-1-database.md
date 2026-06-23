# Phase 1 - Database Schema

> **Prerequisite:** Phase 0 approved and complete.  
> **Goal:** Add the `Booking` model and supporting enums to the existing Prisma schema, then push to the database.

---

## 1.1 Current State

The existing schema has:
- `User` model (Better Auth)
- `Session`, `Account`, `Verification` models (Better Auth)

The `schema.prisma` root file uses `prismaSchemaFolder` (multi-file schema) — we add a new `bookings.prisma` file alongside `auth.prisma`.

---

## 1.2 New File: `bookings.prisma`

**File path:** `packages/db/prisma/schema/bookings.prisma`

```prisma
// ─────────────────────────────────────────────────────────
// Booking model — all catering enquiries / confirmed orders
// ─────────────────────────────────────────────────────────

model Booking {
  id String @id @default(cuid())

  // ── Customer Contact ────────────────────────────────
  customerName  String
  customerEmail String
  customerPhone String

  // ── Event Details ───────────────────────────────────
  eventType    EventType
  eventDate    DateTime
  eventTime    String    // stored as "HH:MM" string e.g. "18:00"
  guestCount   Int
  city         City
  venueAddress String
  specialRequests String?

  // ── Package / Pricing Tier ──────────────────────────
  package      Package  @default(STANDARD)

  // ── Status & Owner Actions ──────────────────────────
  status    BookingStatus @default(PENDING)
  ownerNote String?       // Internal note from owner when accepting/rejecting

  // ── Notification Tracking ───────────────────────────
  ownerNotifiedAt       DateTime?  // When owner got the new-booking email
  customerConfirmedAt   DateTime?  // When customer got the confirmation
  customerRejectedAt    DateTime?  // When customer got the rejection

  // ── Timestamps ──────────────────────────────────────
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([status])
  @@index([city])
  @@index([eventDate])
  @@index([customerEmail])
  @@map("booking")
}

// ─────────────────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────────────────

enum EventType {
  CORPORATE         // Corporate events, office parties, team lunches
  BIRTHDAY          // Birthday parties
  PRIVATE_EVENT     // Private gatherings, house parties
  WEDDING           // Wedding receptions / pre-wedding events
  ANNIVERSARY       // Anniversary celebrations
  OTHER             // Anything else
}

enum City {
  AHMEDABAD
  NADIAD
  ANAND
  VADODARA
}

enum BookingStatus {
  PENDING    // Just submitted — awaiting owner review
  ACCEPTED   // Owner accepted — customer notified
  REJECTED   // Owner rejected — customer notified
  CANCELLED  // Cancelled after acceptance (rare)
}

enum Package {
  STANDARD    // Standard pizza catering
  PREMIUM     // Premium with more variety
  UNLIMITED   // Unlimited servings for large events
}
```

---

## 1.3 DB Export — `packages/db/src/index.ts`

This file should already export the Prisma client. Verify it also exports enums:

```ts
// packages/db/src/index.ts
export { PrismaClient } from "../prisma/generated";
export type { Booking, BookingStatus, EventType, City, Package } from "../prisma/generated";
export { BookingStatus, EventType, City, Package } from "../prisma/generated";
```

---

## 1.4 Type Utilities — `packages/db/src/types.ts`

```ts
import type { Booking } from "../prisma/generated";

// Full booking row — what comes from the DB
export type BookingRow = Booking;

// What we accept from the booking form (no server-computed fields)
export type CreateBookingInput = {
  customerName:    string;
  customerEmail:   string;
  customerPhone:   string;
  eventType:       "CORPORATE" | "BIRTHDAY" | "PRIVATE_EVENT" | "WEDDING" | "ANNIVERSARY" | "OTHER";
  eventDate:       string;    // ISO date string, parsed on server
  eventTime:       string;    // "HH:MM"
  guestCount:      number;
  city:            "AHMEDABAD" | "NADIAD" | "ANAND" | "VADODARA";
  venueAddress:    string;
  specialRequests?: string;
  package:         "STANDARD" | "PREMIUM" | "UNLIMITED";
};

// What the owner sends when accepting/rejecting
export type UpdateBookingStatusInput = {
  bookingId: string;
  status:    "ACCEPTED" | "REJECTED" | "CANCELLED";
  ownerNote?: string;
};

// Summary stats for dashboard
export type BookingStats = {
  total:    number;
  pending:  number;
  accepted: number;
  rejected: number;
  today:    number;
};
```

---

## 1.5 Zod Validation Schemas — `apps/web/src/lib/schemas/booking.ts`

These schemas are shared between the form (client) and server functions.

```ts
import { z } from "zod";

export const EventTypeEnum = z.enum([
  "CORPORATE",
  "BIRTHDAY",
  "PRIVATE_EVENT",
  "WEDDING",
  "ANNIVERSARY",
  "OTHER",
]);

export const CityEnum = z.enum([
  "AHMEDABAD",
  "NADIAD",
  "ANAND",
  "VADODARA",
]);

export const PackageEnum = z.enum([
  "STANDARD",
  "PREMIUM",
  "UNLIMITED",
]);

export const BookingStatusEnum = z.enum([
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
]);

// ── Step 1: Event Details ────────────────────────────────
export const eventDetailsSchema = z.object({
  eventType:  EventTypeEnum,
  eventDate:  z.string()
    .refine(val => {
      const d = new Date(val);
      return !isNaN(d.getTime()) && d > new Date();
    }, "Event date must be a future date"),
  eventTime:  z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  guestCount: z.number().int().min(20, "Minimum 20 guests").max(2000, "Maximum 2000 guests"),
  city:       CityEnum,
  package:    PackageEnum,
});

// ── Step 2: Contact Info ─────────────────────────────────
export const contactInfoSchema = z.object({
  customerName:  z.string().min(2, "Name must be at least 2 characters").max(100),
  customerEmail: z.string().email("Please enter a valid email"),
  customerPhone: z.string()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number"),
});

// ── Step 3: Venue Details ────────────────────────────────
export const venueDetailsSchema = z.object({
  venueAddress:    z.string().min(10, "Please provide the full venue address").max(500),
  specialRequests: z.string().max(1000).optional(),
});

// ── Combined (for server function) ──────────────────────
export const createBookingSchema = eventDetailsSchema
  .merge(contactInfoSchema)
  .merge(venueDetailsSchema);

// ── Status update (owner) ────────────────────────────────
export const updateBookingStatusSchema = z.object({
  bookingId: z.string().cuid(),
  status:    z.enum(["ACCEPTED", "REJECTED", "CANCELLED"]),
  ownerNote: z.string().max(500).optional(),
});

export type CreateBookingInput  = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
```

---

## 1.6 Display Helpers — `apps/web/src/lib/booking-labels.ts`

```ts
export const EVENT_TYPE_LABELS: Record<string, string> = {
  CORPORATE:    "Corporate Event",
  BIRTHDAY:     "Birthday Party",
  PRIVATE_EVENT:"Private Gathering",
  WEDDING:      "Wedding Reception",
  ANNIVERSARY:  "Anniversary",
  OTHER:        "Other",
};

export const CITY_LABELS: Record<string, string> = {
  AHMEDABAD: "Ahmedabad",
  NADIAD:    "Nadiad",
  ANAND:     "Anand",
  VADODARA:  "Vadodara",
};

export const PACKAGE_LABELS: Record<string, { name: string; description: string; minGuests: number }> = {
  STANDARD: {
    name: "Classic Feast",
    description: "3 pizza varieties, salad, beverages",
    minGuests: 20,
  },
  PREMIUM: {
    name: "Premium Fire",
    description: "6 pizza varieties, starters, salad, dessert, beverages",
    minGuests: 50,
  },
  UNLIMITED: {
    name: "Unlimited Blaze",
    description: "Unlimited pizzas, full menu, live station, dedicated staff",
    minGuests: 100,
  },
};

export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING:   { label: "Pending Review", color: "amber" },
  ACCEPTED:  { label: "Confirmed",      color: "green" },
  REJECTED:  { label: "Declined",       color: "red" },
  CANCELLED: { label: "Cancelled",      color: "zinc" },
};
```

---

## 1.7 Migration Steps

```bash
# Step 1: Create the new schema file
# (We write packages/db/prisma/schema/bookings.prisma manually)

# Step 2: Push schema to DB
bun db:push

# Step 3: Regenerate Prisma client
bun db:generate

# Step 4: Verify new tables exist
bun db:studio
```

Expected output after `db:push`:
```
✓ Generated Prisma Client
✓ Created table: booking
✓ Created enum: EventType, City, BookingStatus, Package
```

---

## 1.8 Seed Data (for development)

**File:** `packages/db/src/seed.ts`

```ts
import { PrismaClient } from "../prisma/generated";

const db = new PrismaClient();

async function main() {
  // Create sample bookings for dashboard testing
  await db.booking.createMany({
    data: [
      {
        customerName:  "Rahul Mehta",
        customerEmail: "rahul.mehta@example.com",
        customerPhone: "9876543210",
        eventType:     "CORPORATE",
        eventDate:     new Date("2026-07-15T18:00:00"),
        eventTime:     "18:00",
        guestCount:    150,
        city:          "AHMEDABAD",
        venueAddress:  "Prahaladnagar Corporate Park, SG Highway, Ahmedabad",
        package:       "PREMIUM",
        status:        "PENDING",
      },
      {
        customerName:  "Priya Shah",
        customerEmail: "priya.shah@example.com",
        customerPhone: "9812345678",
        eventType:     "BIRTHDAY",
        eventDate:     new Date("2026-07-20T19:30:00"),
        eventTime:     "19:30",
        guestCount:    60,
        city:          "NADIAD",
        venueAddress:  "Shreeji Banquet Hall, College Road, Nadiad",
        package:       "STANDARD",
        status:        "ACCEPTED",
        customerConfirmedAt: new Date(),
      },
      {
        customerName:  "Amit Patel",
        customerEmail: "amit.patel@example.com",
        customerPhone: "9988776655",
        eventType:     "WEDDING",
        eventDate:     new Date("2026-08-05T20:00:00"),
        eventTime:     "20:00",
        guestCount:    400,
        city:          "VADODARA",
        venueAddress:  "Celebration Lawns, Akota, Vadodara",
        package:       "UNLIMITED",
        status:        "PENDING",
      },
    ],
  });

  console.log("✓ Seed data inserted");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
```

Run with: `bun run packages/db/src/seed.ts`

---

## 1.9 Verification Checklist

- [ ] `bun db:push` completes without errors
- [ ] `booking` table visible in `bun db:studio`
- [ ] All 4 enums created: `EventType`, `City`, `BookingStatus`, `Package`
- [ ] Indexes on `status`, `city`, `eventDate`, `customerEmail` created
- [ ] Zod schemas import without TypeScript errors
- [ ] Seed script inserts 3 test bookings successfully
- [ ] Prisma client generates TypeScript types for `Booking`, `BookingStatus`, etc.

---

**Previous:** [Phase 0 - Design System](phase-0-design-system.md)  
**Next:** [Phase 2 - Landing Page](phase-2-landing-page.md)
