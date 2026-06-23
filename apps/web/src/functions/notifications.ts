import { Resend } from "resend";
import type { Booking } from "@therollingdough/db";
import db from "@therollingdough/db";
import { render } from "@react-email/components";
import { NewBookingNotification } from "@/emails/NewBookingNotification";
import { BookingConfirmation } from "@/emails/BookingConfirmation";
import { BookingRejection } from "@/emails/BookingRejection";
import { EVENT_TYPE_LABELS, CITY_LABELS } from "@/lib/booking-labels";
import { env } from "@therollingdough/env/server";
import React from "react";

console.log("[notifications.ts] Initializing Resend client with key:", env.RESEND_API_KEY ? "key exists" : "NO KEY FOUND");

const resend = new Resend(env.RESEND_API_KEY);
const fromEmail = env.FROM_EMAIL || env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
const ownerEmail = env.OWNER_EMAIL || "onboarding@resend.dev";
const ownerName = env.OWNER_NAME || "Pizza Catering";

console.log("[notifications.ts] Env parameters: fromEmail =", fromEmail, "ownerEmail =", ownerEmail);

export async function sendOwnerNotification(booking: Booking) {
  console.log("[sendOwnerNotification] Triggered for booking ID:", booking.id);
  try {
    const html = await render(
      React.createElement(NewBookingNotification, { booking })
    );

    const result = await resend.emails.send({
      from: `${ownerName} <${fromEmail}>`,
      to: [ownerEmail],
      subject: `New Booking Request — ${EVENT_TYPE_LABELS[booking.eventType] || booking.eventType} | ${CITY_LABELS[booking.city] || booking.city}`,
      html,
    });

    console.log("[sendOwnerNotification] Resend email send response:", result);

    if (result.error) {
      console.error("[sendOwnerNotification] Resend error:", result.error);
    } else {
      // Update DB to record notification sent
      await db.booking.update({
        where: { id: booking.id },
        data: { ownerNotifiedAt: new Date() },
      });
      console.log("[sendOwnerNotification] DB updated with ownerNotifiedAt");
    }
  } catch (error) {
    console.error("[sendOwnerNotification] Failed to send owner notification email:", error);
  }
}

export async function sendCustomerConfirmation(booking: Booking) {
  console.log("[sendCustomerConfirmation] Triggered for booking ID:", booking.id, "customerEmail:", booking.customerEmail);
  try {
    const html = await render(
      React.createElement(BookingConfirmation, { booking })
    );

    const result = await resend.emails.send({
      from: `${ownerName} <${fromEmail}>`,
      to: [booking.customerEmail],
      subject: "Your Pizza Event is Confirmed! 🍕",
      html,
    });

    console.log("[sendCustomerConfirmation] Resend email send response:", result);

    if (result.error) {
      console.error("[sendCustomerConfirmation] Resend error details:", result.error);
    }
  } catch (error) {
    console.error("[sendCustomerConfirmation] Failed to send customer confirmation email:", error);
  }
}

export async function sendCustomerRejection(booking: Booking) {
  console.log("[sendCustomerRejection] Triggered for booking ID:", booking.id, "customerEmail:", booking.customerEmail);
  try {
    const html = await render(
      React.createElement(BookingRejection, { booking })
    );

    const result = await resend.emails.send({
      from: `${ownerName} <${fromEmail}>`,
      to: [booking.customerEmail],
      subject: "Regarding Your Pizza Catering Request",
      html,
    });

    console.log("[sendCustomerRejection] Resend email send response:", result);

    if (result.error) {
      console.error("[sendCustomerRejection] Resend error details:", result.error);
    }
  } catch (error) {
    console.error("[sendCustomerRejection] Failed to send customer rejection email:", error);
  }
}

// Placeholder for WhatsApp since it will be added in the future
export function generateWhatsAppLink(_booking: Booking): string {
  return "";
}
