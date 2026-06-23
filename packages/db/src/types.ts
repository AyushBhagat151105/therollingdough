/**
 * DB type utilities.
 * These supplement the auto-generated Prisma types
 * with utility types used by server functions and UI components.
 */

import type { BookingModel } from "../prisma/generated/models/Booking";

// ── Re-export Prisma model type ────────────────────────────────────────────────
// Alias BookingModel → Booking for cleaner usage everywhere
export type Booking    = BookingModel;
export type BookingRow = BookingModel;


// ── Booking stats for dashboard overview ──────────────────────────────────────

export type BookingStats = {
  total:    number;
  pending:  number;
  accepted: number;
  rejected: number;
  today:    number;
};

// ── Paginated list result ──────────────────────────────────────────────────────

export type BookingListResult = {
  bookings: BookingRow[];
  total:    number;
  page:     number;
  limit:    number;
};
