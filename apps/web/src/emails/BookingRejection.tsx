import {
  Html, Head, Body, Container, Section, Text, Heading,
  Hr, Button, Preview
} from "@react-email/components";
import type { Booking } from "@therollingdough/db";
import { CITY_LABELS } from "@/lib/booking-labels";

interface Props { booking: Booking; }

export function BookingRejection({ booking }: Props) {
  const eventDate = new Date(booking.eventDate).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });

  return (
    <Html lang="en">
      <Head />
      <Preview>Regarding Your Pizza Catering Request</Preview>
      <Body style={body}>
        <Container style={container}>

          {/* Header */}
          <Section style={header}>
            <Text style={brandName}>🍕 The Rolling Dough</Text>
            <Heading style={h1}>Your Booking Request Status</Heading>
          </Section>

          <Hr style={divider} />

          {/* Message */}
          <Section style={section}>
            <Text style={text}>Dear {booking.customerName},</Text>
            
            <Text style={text}>
              Thank you for your interest in our live Neapolitan pizza catering services.
            </Text>

            <Text style={text}>
              Unfortunately, we are unable to accommodate your booking request for <strong style={highlightText}>{eventDate}</strong> in <strong style={highlightText}>{CITY_LABELS[booking.city] || booking.city}</strong> due to prior commitments on that date. We restrict ourselves to a limited number of events to maintain our high quality of service.
            </Text>

            {booking.ownerNote && (
              <div style={noteContainer}>
                <Text style={noteTitle}>Note from our team:</Text>
                <Text style={noteBody}>"{booking.ownerNote}"</Text>
              </div>
            )}

            <Text style={text}>
              We would love to serve you at another event in the future. Please feel free to:
            </Text>
            <ul style={list}>
              <li style={listItem}>Check availability for alternative dates on our booking portal.</li>
              <li style={listItem}>Reach out to us directly at 8141908888 to discuss other schedule arrangements.</li>
            </ul>
          </Section>

          <Hr style={divider} />

          {/* CTA */}
          <Section style={ctaSection}>
            <Button
              href={`${process.env.BETTER_AUTH_URL}/book`}
              style={ctaButton}
            >
              Explore Other Dates
            </Button>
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
const h1       = { color: "#f5f4f0", fontSize: "24px", margin: "0", fontWeight: "700", lineHeight: "1.2" };
const section  = { padding: "24px 40px" };
const text     = { color: "#f5f4f0", fontSize: "14px", lineHeight: "1.5", margin: "0 0 16px" };
const highlightText = { color: "#e06c2e", fontWeight: "600" };
const noteContainer = {
  backgroundColor: "rgba(224,108,46,0.03)",
  borderLeft:      "3px solid #e06c2e",
  padding:         "16px 20px",
  margin:          "20px 0",
  borderRadius:    "0 8px 8px 0",
};
const noteTitle = { color: "#e06c2e", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" as const, margin: "0 0 4px", letterSpacing: "0.05em" };
const noteBody  = { color: "#f5f4f0", fontSize: "13.5px", fontStyle: "italic", margin: "0", lineHeight: "1.5" };
const divider  = { borderColor: "rgba(255,255,255,0.08)", margin: "0" };
const list     = { paddingLeft: "20px", margin: "0 0 16px", color: "#f5f4f0" };
const listItem = { fontSize: "13px", color: "#d5d4d0", margin: "8px 0", lineHeight: "1.5" };
const ctaSection = { padding: "24px 40px 32px", textAlign: "center" as const };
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

export default BookingRejection;
