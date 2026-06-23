import {
  Html, Head, Body, Container, Section, Text, Heading,
  Hr, Row, Column, Preview
} from "@react-email/components";
import type { Booking } from "@therollingdough/db";
import { EVENT_TYPE_LABELS, CITY_LABELS, PACKAGE_DETAILS } from "@/lib/booking-labels";

interface Props { booking: Booking; }

export function BookingConfirmation({ booking }: Props) {
  const eventDate = new Date(booking.eventDate).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <Html lang="en">
      <Head />
      <Preview>Your Pizza Event is Confirmed! 🍕</Preview>
      <Body style={body}>
        <Container style={container}>

          {/* Header */}
          <Section style={header}>
            <Text style={brandName}>🍕 The Rolling Dough</Text>
            <div style={badgeContainer}>
              <span style={confirmedBadge}>✓ Confirmed</span>
            </div>
            <Heading style={h1}>Your Event is Booked!</Heading>
            <Text style={subtext}>We are excited to fire up the ovens for you.</Text>
          </Section>

          <Hr style={divider} />

          {/* Greeting */}
          <Section style={section}>
            <Text style={text}>Dear {booking.customerName},</Text>
            <Text style={text}>
              Great news! Your pizza catering booking request has been confirmed. Below are the details for your upcoming event.
            </Text>
          </Section>

          <Hr style={divider} />

          {/* Event Summary Card */}
          <Section style={summarySection}>
            <Heading style={h2}>Event Summary</Heading>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Event Type</Text></Column>
              <Column><Text style={value}>{EVENT_TYPE_LABELS[booking.eventType]}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Date & Time</Text></Column>
              <Column><Text style={value}>{eventDate} at {booking.eventTime}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Guests</Text></Column>
              <Column><Text style={value}>{booking.guestCount} people</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>City</Text></Column>
              <Column><Text style={value}>{CITY_LABELS[booking.city]}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Package</Text></Column>
              <Column><Text style={value}>{PACKAGE_DETAILS[booking.package]?.name || booking.package}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Venue Address</Text></Column>
              <Column><Text style={value}>{booking.venueAddress}</Text></Column>
            </Row>
          </Section>

          <Hr style={divider} />

          {/* Next Steps */}
          <Section style={section}>
            <Heading style={h2}>What's Next?</Heading>
            <ul style={list}>
              <li style={listItem}>We will call you 48 hours before the event for final coordination.</li>
              <li style={listItem}>Our catering team will arrive approximately 90 minutes before your serving time.</li>
              <li style={listItem}>Setup takes about 45 minutes to get the wood-fired ovens to optimal temperature.</li>
            </ul>
          </Section>

          <Hr style={divider} />

          {/* Contact Banner */}
          <Section style={contactBanner}>
            <Text style={contactText}>
              Have questions? Reply directly to this email or call us at <strong style={strongText}>8141908888</strong>.
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>The Rolling Dough · 8141908888 · Ahmedabad, Gujarat</Text>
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
const badgeContainer = { margin: "0 0 12px" };
const confirmedBadge = {
  backgroundColor: "rgba(34,197,94,0.1)",
  color:           "#22c55e",
  border:          "1px solid rgba(34,197,94,0.2)",
  padding:         "4px 10px",
  borderRadius:    "6px",
  fontSize:        "12px",
  fontWeight:      "600",
  display:         "inline-block",
};
const h1       = { color: "#f5f4f0", fontSize: "26px", margin: "0 0 8px", fontWeight: "700", lineHeight: "1.2" };
const subtext  = { color: "#888882", fontSize: "13px", margin: "0" };
const section  = { padding: "24px 40px" };
const summarySection = { padding: "24px 40px", backgroundColor: "#151514" };
const h2       = { color: "#f5f4f0", fontSize: "14px", textTransform: "uppercase" as const, letterSpacing: "0.1em", margin: "0 0 16px", fontWeight: "600" };
const text     = { color: "#f5f4f0", fontSize: "14px", lineHeight: "1.5", margin: "0 0 12px" };
const row      = { margin: "6px 0" };
const colLabel = { width: "130px" };
const label    = { color: "#888882", fontSize: "13px", margin: "0" };
const value    = { color: "#f5f4f0", fontSize: "13px", margin: "0" };
const divider  = { borderColor: "rgba(255,255,255,0.08)", margin: "0" };
const list     = { paddingLeft: "20px", margin: "0", color: "#f5f4f0" };
const listItem = { fontSize: "13px", color: "#d5d4d0", margin: "8px 0", lineHeight: "1.5" };
const contactBanner = { padding: "24px 40px", textAlign: "center" as const };
const contactText = { color: "#888882", fontSize: "13px", margin: "0" };
const strongText = { color: "#e06c2e" };
const footer     = { padding: "20px 40px", borderTop: "1px solid rgba(255,255,255,0.08)" };
const footerText = { color: "#555550", fontSize: "12px", margin: "0", textAlign: "center" as const };

export default BookingConfirmation;
