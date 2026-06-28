# Phase 5 - Notifications (Email + WhatsApp)

> **Prerequisite:** Phase 1 (database), Phase 3 (server functions) complete.  
> **Goal:** Send branded emails via Resend and WhatsApp messages when bookings are created or status changes.

---

## 5.1 Notification Triggers

| Event | Who gets notified | Method |
|-------|------------------|--------|
| New booking submitted | Owner | Email |
| Owner accepts booking | Customer | Email + WhatsApp |
| Owner rejects booking | Customer | Email |

---

## 5.2 Environment Variables Required

Add to `apps/web/.env`:

```env
# Resend (already in project)
RESEND_API_KEY=re_xxxxxxxxxxxxxx

# Email addresses
OWNER_EMAIL=owner@yourdomain.com          # Where new booking alerts go
FROM_EMAIL=bookings@yourdomain.com        # Sender address (verified in Resend)
OWNER_NAME=Pizza Catering                 # Display name for emails

# WhatsApp — choose ONE option:
# Option A: wa.me deep-link (no API needed)
OWNER_WHATSAPP=918141908888               # Country code + number (no spaces)

# Option B: Twilio (if user upgrades later)
# TWILIO_ACCOUNT_SID=ACxxxxxxxx
# TWILIO_AUTH_TOKEN=xxxxxxxx
# TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

> [!IMPORTANT]
> Default implementation uses **Option A — `wa.me` deep-link**. This is the simplest, requires no API setup, and works immediately. The owner dashboard shows a "Send WhatsApp" button that opens a pre-filled WhatsApp message. When user is ready for full automation, upgrade to Twilio (see 5.9).

---

## 5.3 Notifications Server Function — `src/functions/notifications.ts`

```ts
import { Resend } from "resend";
import type { Booking } from "@therollingdough/db";
import { render } from "@react-email/components";
import { NewBookingNotification } from "~/emails/NewBookingNotification";
import { BookingConfirmation }    from "~/emails/BookingConfirmation";
import { BookingRejection }       from "~/emails/BookingRejection";
import { EVENT_TYPE_LABELS, CITY_LABELS, PACKAGE_LABELS } from "~/lib/booking-labels";

const resend = new Resend(process.env.RESEND_API_KEY);

// ── 1. Notify owner of new booking ──────────────────────────────
export async function sendOwnerNotification(booking: Booking) {
  const html = await render(
    NewBookingNotification({ booking }) as React.ReactElement
  );

  await resend.emails.send({
    from:    `Pizza Catering <${process.env.FROM_EMAIL}>`,
    to:      [process.env.OWNER_EMAIL!],
    subject: `New Booking Request — ${EVENT_TYPE_LABELS[booking.eventType]} | ${CITY_LABELS[booking.city]}`,
    html,
  });

  // Update DB to record notification sent
  // (done in the calling server function after this resolves)
}

// ── 2. Send confirmation to customer ────────────────────────────
export async function sendCustomerConfirmation(booking: Booking) {
  const html = await render(
    BookingConfirmation({ booking }) as React.ReactElement
  );

  await resend.emails.send({
    from:    `Pizza Catering <${process.env.FROM_EMAIL}>`,
    to:      [booking.customerEmail],
    subject: `Your Pizza Event is Confirmed! 🍕`,
    html,
  });
}

// ── 3. Send rejection to customer ───────────────────────────────
export async function sendCustomerRejection(booking: Booking) {
  const html = await render(
    BookingRejection({ booking }) as React.ReactElement
  );

  await resend.emails.send({
    from:    `Pizza Catering <${process.env.FROM_EMAIL}>`,
    to:      [booking.customerEmail],
    subject: `Regarding Your Pizza Catering Request`,
    html,
  });
}

// ── 4. Generate WhatsApp deep-link (wa.me) ──────────────────────
export function generateWhatsAppLink(booking: Booking): string {
  const eventDate = new Date(booking.eventDate).toLocaleDateString("en-IN", {
    day:   "numeric",
    month: "long",
    year:  "numeric",
  });

  const message = encodeURIComponent(
    `Hi! Confirming your pizza catering booking:

*Event:* ${EVENT_TYPE_LABELS[booking.eventType]}
*Date:* ${eventDate} at ${booking.eventTime}
*Guests:* ${booking.guestCount} people
*City:* ${CITY_LABELS[booking.city]}
*Package:* ${PACKAGE_LABELS[booking.package].name}

Your booking is *CONFIRMED*. We'll reach out 48 hours before for final coordination. Call us anytime at 8141908888.

Thank you for choosing us! 🍕🔥`
  );

  return `https://wa.me/${process.env.OWNER_WHATSAPP}?text=${message}`;
}
```

---

## 5.4 Email Template 1 — New Booking Notification (to Owner)

**File:** `src/emails/NewBookingNotification.tsx`

```tsx
import {
  Html, Head, Body, Container, Section, Text, Heading,
  Hr, Row, Column, Button, Preview
} from "@react-email/components";
import type { Booking } from "@therollingdough/db";
import { EVENT_TYPE_LABELS, CITY_LABELS, PACKAGE_LABELS } from "~/lib/booking-labels";

interface Props { booking: Booking; }

export function NewBookingNotification({ booking }: Props) {
  const eventDate = new Date(booking.eventDate).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <Html lang="en">
      <Head />
      <Preview>New booking request from {booking.customerName} — {EVENT_TYPE_LABELS[booking.eventType]}</Preview>
      <Body style={body}>
        <Container style={container}>

          {/* Header */}
          <Section style={header}>
            <Text style={brandName}>🍕 Pizza Catering</Text>
            <Heading style={h1}>New Booking Request</Heading>
            <Text style={subtext}>Received {new Date(booking.createdAt).toLocaleString("en-IN")}</Text>
          </Section>

          <Hr style={divider} />

          {/* Customer Info */}
          <Section style={section}>
            <Heading style={h2}>Customer</Heading>
            <Row>
              <Column><Text style={label}>Name</Text></Column>
              <Column><Text style={value}>{booking.customerName}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Email</Text></Column>
              <Column><Text style={value}>{booking.customerEmail}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Phone</Text></Column>
              <Column><Text style={value}>{booking.customerPhone}</Text></Column>
            </Row>
          </Section>

          <Hr style={divider} />

          {/* Event Info */}
          <Section style={section}>
            <Heading style={h2}>Event Details</Heading>
            <Row>
              <Column><Text style={label}>Event Type</Text></Column>
              <Column><Text style={value}>{EVENT_TYPE_LABELS[booking.eventType]}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Date & Time</Text></Column>
              <Column><Text style={value}>{eventDate} at {booking.eventTime}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Guests</Text></Column>
              <Column><Text style={value}>{booking.guestCount} people</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>City</Text></Column>
              <Column><Text style={value}>{CITY_LABELS[booking.city]}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Package</Text></Column>
              <Column><Text style={value}>{PACKAGE_LABELS[booking.package].name}</Text></Column>
            </Row>
            <Row>
              <Column><Text style={label}>Venue</Text></Column>
              <Column><Text style={value}>{booking.venueAddress}</Text></Column>
            </Row>
            {booking.specialRequests && (
              <Row>
                <Column><Text style={label}>Special Requests</Text></Column>
                <Column><Text style={value}>{booking.specialRequests}</Text></Column>
              </Row>
            )}
          </Section>

          <Hr style={divider} />

          {/* CTA */}
          <Section style={ctaSection}>
            <Text style={ctaText}>Review and take action in your dashboard:</Text>
            <Button
              href={`${process.env.BETTER_AUTH_URL}/dashboard/bookings/${booking.id}`}
              style={ctaButton}
            >
              View Booking in Dashboard
            </Button>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>Pizza Catering · 8141908888 · Ahmedabad, Gujarat</Text>
          </Section>

        </Container>
      </Body>
    </Html>
  );
}

// ── Styles ──────────────────────────────────────────────────────
const body = {
  backgroundColor: "#111110",
  fontFamily:      "'Segoe UI', Arial, sans-serif",
  margin:          "0",
  padding:         "0",
};
const container = {
  maxWidth:        "600px",
  margin:          "40px auto",
  backgroundColor: "#1a1a19",
  borderRadius:    "16px",
  overflow:        "hidden",
  border:          "1px solid rgba(255,255,255,0.08)",
};
const header = {
  backgroundColor: "#111110",
  padding:         "32px 40px 24px",
  borderBottom:    "1px solid rgba(255,255,255,0.08)",
};
const brandName = { color: "#e06c2e", fontSize: "14px", margin: "0 0 8px", fontWeight: "600" };
const h1       = { color: "#f5f4f0", fontSize: "26px", margin: "0 0 8px", fontWeight: "700" };
const subtext  = { color: "#888882", fontSize: "13px", margin: "0" };
const section  = { padding: "24px 40px" };
const h2       = { color: "#f5f4f0", fontSize: "14px", textTransform: "uppercase" as const, letterSpacing: "0.1em", margin: "0 0 16px", fontWeight: "600" };
const label    = { color: "#888882", fontSize: "13px", width: "120px", margin: "4px 0" };
const value    = { color: "#f5f4f0", fontSize: "13px", margin: "4px 0" };
const divider  = { borderColor: "rgba(255,255,255,0.08)", margin: "0" };
const ctaSection = { padding: "24px 40px 32px", textAlign: "center" as const };
const ctaText    = { color: "#888882", fontSize: "13px", marginBottom: "16px" };
const ctaButton  = {
  backgroundColor: "#e06c2e",
  color:           "#111110",
  padding:         "14px 28px",
  borderRadius:    "100px",
  fontSize:        "14px",
  fontWeight:      "700",
  textDecoration:  "none",
  display:         "inline-block",
};
const footer     = { padding: "20px 40px", borderTop: "1px solid rgba(255,255,255,0.08)" };
const footerText = { color: "#555550", fontSize: "12px", margin: "0", textAlign: "center" as const };

export default NewBookingNotification;
```

---

## 5.5 Email Template 2 — Booking Confirmation (to Customer)

**File:** `src/emails/BookingConfirmation.tsx`

**Subject:** `Your Pizza Event is Confirmed! 🍕`

**Content structure:**
```
[Header: Large "Confirmed!" with green checkmark icon]

Dear {customerName},

Great news! Your pizza catering booking has been confirmed.

[Event Summary Card:]
  Event:    Corporate Event
  Date:     15 July 2026, 6:00 PM
  Guests:   150 people
  City:     Ahmedabad
  Package:  Premium Fire
  Venue:    Prahaladnagar Corporate Park...

What's next:
- We'll call you 48 hours before the event
- Our team will arrive 90 minutes before event time
- Setup takes approximately 45 minutes

[Questions? Call Us: 8141908888]

[Footer: Brand + Contact]
```

**Design:** Dark email theme (matches brand). Accent color on confirmation badge. Clean, readable, minimal.

---

## 5.6 Email Template 3 — Booking Rejection (to Customer)

**File:** `src/emails/BookingRejection.tsx`

**Subject:** `Regarding Your Pizza Catering Request`

**Content structure:**
```
Dear {customerName},

Thank you for your interest in our pizza catering service.

Unfortunately, we're unable to accommodate your booking request 
for {eventDate} in {city} due to prior commitments on that date.

{if ownerNote: "Note from our team: {ownerNote}"}

We'd love to help with future events. Please feel free to:
- Check availability for other dates
- Call us at 8141908888 to discuss alternatives

[Explore Other Dates →]   → links to /book

We hope to serve you soon!

[Footer]
```

---

## 5.7 WhatsApp Button in Dashboard

**Where it appears:** In the booking detail page (`/dashboard/bookings/$id`), after the owner accepts a booking.

**Component:** `src/components/dashboard/WhatsAppButton.tsx`

```tsx
import { WhatsappLogo } from "@phosphor-icons/react";

interface WhatsAppButtonProps {
  booking: Booking;
  waLink:  string;  // Generated by generateWhatsAppLink() server-side
}

export function WhatsAppButton({ booking, waLink }: WhatsAppButtonProps) {
  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] text-[#111110] font-semibold text-sm transition-all duration-150 hover:bg-[#20BD5C] active:scale-[0.98]"
    >
      <WhatsappLogo weight="fill" size={18} />
      Send WhatsApp Confirmation
    </a>
  );
}
```

**UX flow:**
1. Owner accepts booking in dashboard
2. Confirmation email sends automatically
3. Dashboard shows: "Email sent to customer" status
4. "Send WhatsApp Confirmation" button appears (green)
5. Owner clicks button → opens WhatsApp Web / app with pre-filled message
6. Owner sends it manually (one tap)

This requires NO API key, NO registration, works on day one.

---

## 5.8 Notification Tracking in DB

After sending notifications, update the booking record:

```ts
// In notifications.ts — called after resend.emails.send() resolves
await db.booking.update({
  where: { id: booking.id },
  data:  {
    ownerNotifiedAt:      new Date(),
    // customerConfirmedAt set in updateBookingStatus server fn
  },
});
```

Dashboard shows:
- "Owner notified: 23 Jun 2026, 9:45 PM" ✅
- "Customer confirmed: 23 Jun 2026, 10:02 PM" ✅

---

## 5.9 Upgrade Path to Twilio (Future)

When the owner is ready for fully automated WhatsApp:

```ts
// Install: bun add twilio
import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendWhatsAppConfirmation(booking: Booking) {
  await client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
    to:   `whatsapp:+91${booking.customerPhone}`,
    body: generateWhatsAppMessage(booking),
  });
}
```

This replaces the manual `wa.me` button with a fully automated send — no code changes in the UI, just swap the server function and add env vars.

---

## 5.10 Complete File List

| Action | File |
|--------|------|
| NEW | `apps/web/src/functions/notifications.ts` |
| NEW | `apps/web/src/emails/NewBookingNotification.tsx` |
| NEW | `apps/web/src/emails/BookingConfirmation.tsx` |
| NEW | `apps/web/src/emails/BookingRejection.tsx` |
| NEW | `apps/web/src/components/dashboard/WhatsAppButton.tsx` |
| MODIFY | `apps/web/.env` (add OWNER_EMAIL, FROM_EMAIL, OWNER_WHATSAPP) |

**Dependencies already in project:** `resend`, `@react-email/components`, `react-email` ✅

---

## 5.11 Resend Setup Checklist

Before testing:
1. Go to [resend.com](https://resend.com) → Add domain (or use `onboarding@resend.dev` for testing)
2. Verify domain DNS records
3. Add `RESEND_API_KEY` to `.env`
4. Set `FROM_EMAIL` to a verified Resend domain email
5. Set `OWNER_EMAIL` to the owner's actual email

---

## 5.12 Verification Checklist

- [ ] New booking submission → owner receives email within 30 seconds
- [ ] Email subject includes event type and city
- [ ] Email "View in Dashboard" link works (correct URL)
- [ ] Accept booking → customer receives confirmation email
- [ ] Customer email shows all event details correctly
- [ ] Reject booking → customer receives rejection email
- [ ] Rejection email does NOT say "sorry, we messed up" (it says "prior commitments")
- [ ] `ownerNotifiedAt` timestamp updates in DB after owner email sends
- [ ] `customerConfirmedAt` timestamp updates in DB after confirmation sends
- [ ] WhatsApp button opens WhatsApp with pre-filled message (test on phone)
- [ ] WhatsApp message includes: event type, date, time, guest count, city, package
- [ ] WhatsApp message includes the phone number to call
- [ ] No em-dashes in any email content
- [ ] Dark email theme renders in Gmail (test in Email on Acid or Litmus)
- [ ] All emails have Preview text set (prevents "blank preview" in inbox list)

---

**Previous:** [Phase 4 - Owner Dashboard](phase-4-dashboard.md)  
**Next:** [Phase 6 - Auth & Route Protection](phase-6-auth.md)
