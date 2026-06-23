import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@therollingdough/env/server";

import { PrismaClient } from "../prisma/generated/client";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export default prisma;

// ── Re-export generated types for use in server functions and components ───────
// Note: Prisma 7 generator names the plain model type `BookingModel`
export type { BookingModel as Booking } from "../prisma/generated/models/Booking";
export {
  EventType,
  City,
  BookingStatus,
  Package,
} from "../prisma/generated/enums";
export type {
  EventType as EventTypeValue,
  City as CityValue,
  BookingStatus as BookingStatusValue,
  Package as PackageValue,
} from "../prisma/generated/enums";
