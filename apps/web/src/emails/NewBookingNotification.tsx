import {
  Html, Head, Body, Container, Section, Text, Heading,
  Hr, Row, Column, Button, Preview
} from "@react-email/components";
import type { Booking } from "@therollingdough/db";
import { EVENT_TYPE_LABELS, CITY_LABELS, PACKAGE_DETAILS } from "@/lib/booking-labels";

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
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Name</Text></Column>
              <Column><Text style={value}>{booking.customerName}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Email</Text></Column>
              <Column><Text style={value}>{booking.customerEmail}</Text></Column>
            </Row>
            <Row style={row}>
              <Column style={colLabel}><Text style={label}>Phone</Text></Column>
              <Column><Text style={value}>{booking.customerPhone}</Text></Column>
            </Row>
          </Section>

          <Hr style={divider} />

          {/* Event Info */}
          <Section style={section}>
            <Heading style={h2}>Event Details</Heading>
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
              <Column style={colLabel}><Text style={label}>Venue</Text></Column>
              <Column><Text style={value}>{booking.venueAddress}</Text></Column>
            </Row>
            {booking.specialRequests && (
              <Row style={row}>
                <Column style={colLabel}><Text style={label}>Special Requests</Text></Column>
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
const h1       = { color: "#f5f4f0", fontSize: "26px", margin: "0 0 8px", fontWeight: "700", lineHeight: "1.2" };
const subtext  = { color: "#888882", fontSize: "13px", margin: "0" };
const section  = { padding: "24px 40px" };
const h2       = { color: "#f5f4f0", fontSize: "14px", textTransform: "uppercase" as const, letterSpacing: "0.1em", margin: "0 0 16px", fontWeight: "600" };
const row      = { margin: "6px 0" };
const colLabel = { width: "130px" };
const label    = { color: "#888882", fontSize: "13px", margin: "0" };
const value    = { color: "#f5f4f0", fontSize: "13px", margin: "0" };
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
