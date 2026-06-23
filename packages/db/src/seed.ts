/**
 * Seed script — inserts sample bookings for development & dashboard testing.
 * Run once: bun run packages/db/src/seed.ts
 *
 * Safe to run multiple times (clears existing bookings first in dev).
 */

import prisma from "./index";

async function main() {
  console.log("Seeding bookings...");

  // Clear existing seed data (dev only)
  await prisma.booking.deleteMany({});

  await prisma.booking.createMany({
    data: [
      {
        customerName:  "Devang Rana",
        customerEmail: "devang.rana@aislogi.com",
        customerPhone: "9876543210",
        eventType:     "CORPORATE",
        eventDate:     new Date("2026-07-15T18:00:00"),
        eventTime:     "18:00",
        guestCount:    150,
        city:          "AHMEDABAD",
        venueAddress:  "Prahaladnagar Corporate Park, SG Highway, Ahmedabad 380015",
        package:       "PREMIUM",
        status:        "PENDING",
      },
      {
        customerName:  "Meera Joshi",
        customerEmail: "meera.joshi@gmail.com",
        customerPhone: "9812345678",
        eventType:     "BIRTHDAY",
        eventDate:     new Date("2026-07-20T19:30:00"),
        eventTime:     "19:30",
        guestCount:    60,
        city:          "ANAND",
        venueAddress:  "Shreeji Banquet Hall, College Road, Anand 388001",
        package:       "STANDARD",
        status:        "ACCEPTED",
        customerConfirmedAt: new Date(),
        ownerNote:     "Client confirmed 3:1 pizza ratio. Arrive by 6 PM.",
      },
      {
        customerName:    "Amit Patel",
        customerEmail:   "amit.patel@patelfamily.in",
        customerPhone:   "9988776655",
        eventType:       "WEDDING",
        eventDate:       new Date("2026-08-05T20:00:00"),
        eventTime:       "20:00",
        guestCount:      400,
        city:            "VADODARA",
        venueAddress:    "Celebration Lawns, Akota Garden Road, Vadodara 390020",
        package:         "UNLIMITED",
        status:          "PENDING",
        specialRequests: "Jain-friendly options required. No onion/garlic on at least 2 varieties.",
      },
      {
        customerName:  "Priya Shah",
        customerEmail: "priya.shah@gmail.com",
        customerPhone: "9988112233",
        eventType:     "PRIVATE_EVENT",
        eventDate:     new Date("2026-07-10T19:00:00"),
        eventTime:     "19:00",
        guestCount:    35,
        city:          "NADIAD",
        venueAddress:  "12, Shyamkunj Society, Near Santram Temple, Nadiad 387001",
        package:       "STANDARD",
        status:        "REJECTED",
        ownerNote:     "Date not available — prior booking in Nadiad same evening.",
        customerRejectedAt: new Date(),
      },
    ],
  });

  const count = await prisma.booking.count();
  console.log(`Seed complete — ${count} bookings in database.`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
