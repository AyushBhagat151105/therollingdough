import type { Booking } from "@therollingdough/db";

export async function sendOwnerNotification(booking: Booking) {
  console.log("[Notification Mock] Owner notified of booking:", booking.id);
}

export async function sendCustomerConfirmation(booking: Booking) {
  console.log("[Notification Mock] Customer booking accepted confirmation:", booking.id);
}

export async function sendCustomerRejection(booking: Booking) {
  console.log("[Notification Mock] Customer booking rejected notification:", booking.id);
}

export function generateWhatsAppLink(_booking: Booking): string {
  return `https://wa.me/918141908888?text=Mock`;
}
