import { z } from "zod";

// ── Enum schemas ─────────────────────────────────────────────────────────────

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

// ── Step 1: Event Details ─────────────────────────────────────────────────────

export const eventDetailsSchema = z.object({
  eventType: EventTypeEnum,
  eventDate: z
    .string()
    .min(1, "Please select a date")
    .refine((val) => {
      const d = new Date(val);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return !isNaN(d.getTime()) && d >= today;
    }, "Event date must be today or a future date"),
  eventTime: z
    .string()
    .regex(/^([0-1]?\d|2[0-3]):[0-5]\d$/, "Please select a valid time"),
  guestCount: z
    .number({error: "Please enter a number" })
    .int()
    .min(20, "Minimum 20 guests required")
    .max(2000, "Maximum 2000 guests"),
  city: CityEnum,
  package: PackageEnum,
});

// ── Step 2: Contact Info ──────────────────────────────────────────────────────

export const contactInfoSchema = z.object({
  customerName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  customerEmail: z
    .string()
    .email("Please enter a valid email address"),
  customerPhone: z
    .string()
    .regex(
      /^[6-9]\d{9}$/,
      "Please enter a valid 10-digit Indian mobile number (starts with 6-9)",
    ),
});

// ── Step 3: Venue & Extras ────────────────────────────────────────────────────

export const venueDetailsSchema = z.object({
  venueAddress: z
    .string()
    .min(10, "Please provide the full venue address")
    .max(500, "Address is too long"),
  specialRequests: z.string().max(1000, "Maximum 1000 characters").optional(),
});

// ── Combined schema (used by the server function) ─────────────────────────────

export const createBookingSchema = eventDetailsSchema
  .merge(contactInfoSchema)
  .merge(venueDetailsSchema);

// ── Status update (owner action in dashboard) ─────────────────────────────────

export const updateBookingStatusSchema = z.object({
  bookingId: z.string().min(1, "Booking ID required"),
  status: z.enum(["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"]),
  ownerNote: z.string().max(500).optional(),
});

// ── Inferred TypeScript types ──────────────────────────────────────────────────

export type EventType = z.infer<typeof EventTypeEnum>;
export type City = z.infer<typeof CityEnum>;
export type Package = z.infer<typeof PackageEnum>;
export type BookingStatus = z.infer<typeof BookingStatusEnum>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
export type EventDetailsInput = z.infer<typeof eventDetailsSchema>;
export type ContactInfoInput = z.infer<typeof contactInfoSchema>;
export type VenueDetailsInput = z.infer<typeof venueDetailsSchema>;
