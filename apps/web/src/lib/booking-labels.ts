/**
 * Display helpers for booking enums.
 * Import these everywhere you render human-readable labels
 * instead of raw enum values.
 */

// ── Event Types ────────────────────────────────────────────────────────────────

export const EVENT_TYPE_LABELS: Record<string, string> = {
  CORPORATE: "Corporate Event",
  BIRTHDAY: "Birthday Party",
  PRIVATE_EVENT: "Private Gathering",
  WEDDING: "Wedding Reception",
  ANNIVERSARY: "Anniversary",
  OTHER: "Other",
};

export const EVENT_TYPE_OPTIONS = [
  { value: "CORPORATE",    label: "Corporate Event",    description: "Office parties, team lunches, product launches" },
  { value: "BIRTHDAY",     label: "Birthday Party",     description: "Milestone birthdays, kids parties, surprise events" },
  { value: "PRIVATE_EVENT",label: "Private Gathering",  description: "House parties, get-togethers, family celebrations" },
  { value: "WEDDING",      label: "Wedding Reception",  description: "Wedding receptions, pre-wedding functions" },
  { value: "ANNIVERSARY",  label: "Anniversary",        description: "Wedding anniversaries, company milestones" },
  { value: "OTHER",        label: "Other",              description: "Any other event we haven't listed" },
] as const;

// ── Cities ─────────────────────────────────────────────────────────────────────

export const CITY_LABELS: Record<string, string> = {
  AHMEDABAD: "Ahmedabad",
  NADIAD:    "Nadiad",
  ANAND:     "Anand",
  VADODARA:  "Vadodara",
};

export const CITY_OPTIONS = [
  { value: "AHMEDABAD", label: "Ahmedabad" },
  { value: "NADIAD",    label: "Nadiad" },
  { value: "ANAND",     label: "Anand" },
  { value: "VADODARA",  label: "Vadodara" },
] as const;

// ── Packages ───────────────────────────────────────────────────────────────────

export const PACKAGE_DETAILS: Record<
  string,
  { name: string; tagline: string; description: string; minGuests: number; highlights: string[] }
> = {
  STANDARD: {
    name:        "Classic Feast",
    tagline:     "Perfect for small events",
    description: "3 pizza varieties crafted fresh at your venue",
    minGuests:   20,
    highlights:  ["3 pizza varieties", "Salad station", "Soft beverages", "Dedicated staff"],
  },
  PREMIUM: {
    name:        "Premium Fire",
    tagline:     "Our most popular choice",
    description: "6 pizza varieties with starters and dessert",
    minGuests:   50,
    highlights:  ["6 pizza varieties", "Starters", "Salad station", "Dessert", "Beverages", "Dedicated team"],
  },
  UNLIMITED: {
    name:        "Unlimited Blaze",
    tagline:     "For the big celebrations",
    description: "Unlimited pizzas, full menu, live station",
    minGuests:   100,
    highlights:  ["Unlimited pizzas", "Full menu", "Live station setup", "Custom toppings bar", "Dedicated crew"],
  },
};

export const PACKAGE_OPTIONS = [
  { value: "STANDARD",  label: "Classic Feast",   minGuests: 20 },
  { value: "PREMIUM",   label: "Premium Fire",    minGuests: 50 },
  { value: "UNLIMITED", label: "Unlimited Blaze", minGuests: 100 },
] as const;

// ── Booking Status ─────────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<
  string,
  { label: string; shortLabel: string; colorClass: string; bgClass: string; borderClass: string }
> = {
  PENDING: {
    label:       "Pending Review",
    shortLabel:  "Pending",
    colorClass:  "text-amber-400",
    bgClass:     "bg-amber-500/10",
    borderClass: "border-amber-500/30",
  },
  ACCEPTED: {
    label:       "Confirmed",
    shortLabel:  "Confirmed",
    colorClass:  "text-green-400",
    bgClass:     "bg-green-500/10",
    borderClass: "border-green-500/30",
  },
  REJECTED: {
    label:       "Declined",
    shortLabel:  "Declined",
    colorClass:  "text-red-400",
    bgClass:     "bg-red-500/10",
    borderClass: "border-red-500/30",
  },
  CANCELLED: {
    label:       "Cancelled",
    shortLabel:  "Cancelled",
    colorClass:  "text-zinc-400",
    bgClass:     "bg-zinc-500/10",
    borderClass: "border-zinc-500/30",
  },
};

// ── Event time options (used in form select) ───────────────────────────────────

export const TIME_OPTIONS = [
  { value: "10:00", label: "10:00 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "15:00", label: "3:00 PM" },
  { value: "16:00", label: "4:00 PM" },
  { value: "17:00", label: "5:00 PM" },
  { value: "18:00", label: "6:00 PM" },
  { value: "19:00", label: "7:00 PM" },
  { value: "20:00", label: "8:00 PM" },
  { value: "21:00", label: "9:00 PM" },
  { value: "22:00", label: "10:00 PM" },
] as const;

// ── Formatting helpers ─────────────────────────────────────────────────────────

/**
 * Format a 24h time string ("18:00") to a readable label ("6:00 PM")
 */
export function formatTime(time: string): string {
  const option = TIME_OPTIONS.find((o) => o.value === time);
  if (option) return option.label;
  // Fallback: manual parse
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/**
 * Format an event date + time to a full readable string
 * e.g. "Saturday, 15 July 2026, 6:00 PM"
 */
export function formatEventDateTime(date: Date | string, time: string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const dateStr = d.toLocaleDateString("en-IN", {
    weekday: "long",
    day:     "numeric",
    month:   "long",
    year:    "numeric",
  });
  return `${dateStr}, ${formatTime(time)}`;
}

/**
 * Format a phone number string to display format
 * "9876543210" → "98765 43210"
 */
export function formatPhone(phone: string): string {
  if (phone.length === 10) {
    return `${phone.slice(0, 5)} ${phone.slice(5)}`;
  }
  return phone;
}

/**
 * Generate a short booking reference from a cuid
 * "clxyz123456" → "BK-XYZ123"
 */
export function formatBookingRef(id: string): string {
  return `BK-${id.slice(-6).toUpperCase()}`;
}
