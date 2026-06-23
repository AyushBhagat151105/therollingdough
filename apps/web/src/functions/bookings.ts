import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import db from "@therollingdough/db";
import { createBookingSchema, updateBookingStatusSchema } from "@/lib/schemas/booking";
import { authMiddleware } from "@/middleware/auth";
import { sendOwnerNotification, sendCustomerConfirmation, sendCustomerRejection } from "@/functions/notifications";

// ── Create Booking (public) ──────────────────────────────────────
export const createBooking = createServerFn({ method: "POST" })
  .validator(createBookingSchema)
  .handler(async ({ data }) => {
    // Double booking guard
    const startOfDay = new Date(`${data.eventDate}T00:00:00`);
    const endOfDay = new Date(`${data.eventDate}T23:59:59`);
    const existingAccepted = await db.booking.findFirst({
      where: {
        eventDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: "ACCEPTED",
      },
    });

    if (existingAccepted) {
      throw new Error("DATE_FULLY_BOOKED");
    }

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
  .middleware([authMiddleware])
  .validator(
    z.object({
      status: z.enum(["ALL", "PENDING", "ACCEPTED", "REJECTED", "CANCELLED"]).default("ALL"),
      city: z.enum(["ALL", "AHMEDABAD", "NADIAD", "ANAND", "VADODARA"]).default("ALL"),
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(50).default(20),
    })
  )
  .handler(async ({ data, context }) => {
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }

    const where = {
      ...(data.status !== "ALL" ? { status: data.status } : {}),
      ...(data.city !== "ALL" ? { city: data.city } : {}),
    };

    const [bookings, total] = await Promise.all([
      db.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (data.page - 1) * data.limit,
        take: data.limit,
      }),
      db.booking.count({ where }),
    ]);

    return { bookings, total, page: data.page, limit: data.limit };
  });

// ── Get Single Booking (owner only) ─────────────────────────────
export const getBooking = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }

    const booking = await db.booking.findUnique({ where: { id: data.id } });
    if (!booking) throw new Error("Booking not found");
    return booking;
  });

// ── Update Booking Status (owner only) ──────────────────────────
export const updateBookingStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateBookingStatusSchema)
  .handler(async ({ data, context }) => {
    console.log("[updateBookingStatus] Triggered with:", data);
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }

    const booking = await db.booking.update({
      where: { id: data.bookingId },
      data: {
        status: data.status,
        ownerNote: data.ownerNote,
        ...(data.status === "ACCEPTED" ? { customerConfirmedAt: new Date() } : {}),
        ...(data.status === "REJECTED" ? { customerRejectedAt: new Date() } : {}),
        ...(data.status === "PENDING" ? { customerConfirmedAt: null, customerRejectedAt: null } : {}),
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
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }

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

// ── Get Unavailable Dates (public) ──────────────────────────────────
export const getUnavailableDates = createServerFn({ method: "GET" })
  .handler(async () => {
    const bookings = await db.booking.findMany({
      where: { status: "ACCEPTED" },
      select: { eventDate: true },
    });

    const dates = bookings.map((b) => {
      const d = new Date(b.eventDate);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    });

    return Array.from(new Set(dates));
  });

// ── Get Conflicting Bookings (owner only) ───────────────────────────
export const getConflictingBookings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      date: z.string(), // YYYY-MM-DD
      excludeBookingId: z.string().optional(),
    })
  )
  .handler(async ({ data, context }) => {
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }
    const startOfDay = new Date(`${data.date}T00:00:00`);
    const endOfDay = new Date(`${data.date}T23:59:59`);

    const conflicts = await db.booking.findMany({
      where: {
        eventDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        ...(data.excludeBookingId ? { id: { not: data.excludeBookingId } } : {}),
      },
      orderBy: { eventDate: "asc" },
    });
    return conflicts;
  });

// ── Get Bookings by Date Range for Calendar (owner only) ─────────────
export const getCalendarBookings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      start: z.string(), // YYYY-MM-DD
      end: z.string(),   // YYYY-MM-DD
    })
  )
  .handler(async ({ data, context }) => {
    if (!context.session) {
      throw new Error("UNAUTHORIZED");
    }
    const startDate = new Date(`${data.start}T00:00:00`);
    const endDate = new Date(`${data.end}T23:59:59`);

    const bookings = await db.booking.findMany({
      where: {
        eventDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { eventDate: "asc" },
    });
    return bookings;
  });

// ── Get Public Bookings by Date Range (public) ──────────────────────
export const getPublicBookings = createServerFn({ method: "GET" })
  .validator(
    z.object({
      start: z.string(), // YYYY-MM-DD
      end: z.string(),   // YYYY-MM-DD
    })
  )
  .handler(async ({ data }) => {
    const startDate = new Date(`${data.start}T00:00:00`);
    const endDate = new Date(`${data.end}T23:59:59`);

    const bookings = await db.booking.findMany({
      where: {
        eventDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        eventDate: true,
        status: true,
      },
    });

    return bookings;
  });
