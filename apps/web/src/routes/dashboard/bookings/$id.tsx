import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useBooking, useUpdateBookingStatus, useConflictingBookings } from "@/lib/queries/bookings";
import { BookingStatusBadge } from "@/components/dashboard/BookingStatusBadge";
import { ConfirmActionDialog } from "@/components/dashboard/ConfirmActionDialog";
import {
  CITY_LABELS,
  PACKAGE_DETAILS,
  formatBookingRef,
  formatPhone,
  formatEventDateTime,
} from "@/lib/booking-labels";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Envelope,
  Phone,
  Calendar,
  Users,
  Package,
  MapPin,
  Clock,
  Check,
  X,
  ArrowClockwise,
  CheckCircle,
  XCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { motion } from "motion/react";

export const Route = createFileRoute("/dashboard/bookings/$id")({
  component: BookingDetailPage,
});

function BookingDetailPage() {
  const { id } = Route.useParams();

  const { data: booking, isLoading, error } = useBooking(id);
  const updateMutation = useUpdateBookingStatus();

  // Convert eventDate to YYYY-MM-DD format
  const getBookingDateStr = () => {
    if (!booking) return "";
    const dateObj = new Date(booking.eventDate);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const dateStr = getBookingDateStr();
  const { data: conflicts } = useConflictingBookings(dateStr, booking?.id);

  const [note, setNote] = useState("");
  const [dialogType, setDialogType] = useState<"accept" | "decline" | "reset" | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-6 w-32 rounded-lg" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-64 md:col-span-2 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="space-y-6 max-w-4xl">
        <Link
          to="/dashboard/bookings"
          search={{ status: "ALL", city: "ALL", page: 1 }}
          className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground font-semibold"
        >
          <ArrowLeft size={16} />
          Back to Bookings
        </Link>
        <div className="p-8 bg-surface border border-red-500/20 rounded-2xl text-center text-red-400">
          Booking not found or failed to load.
        </div>
      </div>
    );
  }

  const bookingRef = formatBookingRef(booking.id);
  const formattedDate = formatEventDateTime(booking.eventDate, booking.eventTime);
  const createdDate = new Date(booking.createdAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const packageInfo = PACKAGE_DETAILS[booking.package];
  const confirmedConflict = conflicts?.find((c) => c.status === "ACCEPTED");
  const pendingConflicts = conflicts?.filter((c) => c.status === "PENDING") || [];

  const handleAction = async (status: "ACCEPTED" | "REJECTED" | "PENDING") => {
    try {
      await updateMutation.mutateAsync({
        bookingId: id,
        status,
        ownerNote: note || undefined,
      });

      if (status === "ACCEPTED") {
        toast.success("Booking accepted successfully! Email confirmation queued.");
      } else if (status === "REJECTED") {
        toast.success("Booking inquiry declined.");
      } else {
        toast.success("Booking status reset back to Pending.");
      }
      setDialogType(null);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 max-w-4xl"
    >
      {/* Back button */}
      <Link
        to="/dashboard/bookings"
        search={{ status: "ALL", city: "ALL", page: 1 }}
        className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground font-semibold transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Bookings
      </Link>

      {/* Scheduling Conflicts Warning Banner */}
      {booking.status === "PENDING" && confirmedConflict && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 text-red-200 text-sm">
          <span className="text-red-400 shrink-0 font-bold">⚠️ Scheduling Conflict:</span>
          <div>
            Another booking (<Link to="/dashboard/bookings/$id" params={{ id: confirmedConflict.id }} className="underline font-semibold hover:text-white font-mono">{formatBookingRef(confirmedConflict.id)}</Link>) has already been confirmed and accepted for this date. Confirming this inquiry will create a scheduling conflict.
          </div>
        </div>
      )}

      {/* Multiple Pending Inquiries Notice Banner */}
      {booking.status === "PENDING" && pendingConflicts.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 flex gap-3 text-yellow-200 text-sm">
          <span className="text-yellow-400 shrink-0 font-bold">💡 Multiple Inquiries:</span>
          <div>
            There {pendingConflicts.length === 1 ? "is another" : `are ${pendingConflicts.length} other`} pending inquiries for this date:
            <div className="flex flex-wrap gap-2 mt-2">
              {pendingConflicts.map((c) => (
                <Link
                  key={c.id}
                  to="/dashboard/bookings/$id"
                  params={{ id: c.id }}
                  className="inline-flex items-center gap-1.5 bg-white/5 border border-white/8 hover:bg-white/10 px-2.5 py-1 rounded-full text-xs font-mono font-medium hover:text-white transition-colors"
                >
                  {formatBookingRef(c.id)} ({c.customerName})
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Title block */}
      <div className="bg-surface border border-white/8 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-foreground-faint block">
            Booking Reference
          </span>
          <h2 className="text-2xl font-extrabold text-foreground font-mono mt-0.5">
            {bookingRef}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <BookingStatusBadge status={booking.status as any} className="text-sm py-1.5 px-4" />
          {/* Allow resetting status if already ACCEPTED or REJECTED */}
          {booking.status !== "PENDING" && (
            <button
              onClick={() => setDialogType("reset")}
              className="p-2 bg-white/4 hover:bg-white/8 text-foreground-muted hover:text-foreground rounded-full border border-white/8 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs font-semibold px-3"
              title="Reset to Pending"
            >
              <ArrowClockwise size={14} />
              <span>Reset Status</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Details */}
          <div className="bg-surface border border-white/8 rounded-2xl p-6 md:p-8 space-y-6">
            <h3 className="text-sm font-mono uppercase tracking-widest text-foreground-faint border-b border-white/8 pb-3">
              Customer Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="text-xs text-foreground-faint block">Name</span>
                <span className="text-sm font-semibold text-foreground mt-1 block">
                  {booking.customerName}
                </span>
              </div>

              <div>
                <span className="text-xs text-foreground-faint block">Phone Number</span>
                <a
                  href={`tel:${booking.customerPhone}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline mt-1"
                >
                  <Phone size={14} />
                  {formatPhone(booking.customerPhone)}
                </a>
              </div>

              <div className="sm:col-span-2">
                <span className="text-xs text-foreground-faint block">Email Address</span>
                <a
                  href={`mailto:${booking.customerEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline mt-1"
                >
                  <Envelope size={14} />
                  {booking.customerEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Event Details */}
          <div className="bg-surface border border-white/8 rounded-2xl p-6 md:p-8 space-y-6">
            <h3 className="text-sm font-mono uppercase tracking-widest text-foreground-faint border-b border-white/8 pb-3">
              Event Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="text-accent mt-0.5" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Date & Time</span>
                  <span className="text-foreground font-semibold mt-0.5 block">
                    {formattedDate}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="text-accent mt-0.5" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Guest Count</span>
                  <span className="text-foreground font-semibold mt-0.5 block">
                    {booking.guestCount} guests
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package className="text-accent mt-0.5" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Selected Package</span>
                  <span className="text-foreground font-semibold mt-0.5 block">
                    {packageInfo?.name || booking.package}
                  </span>
                  <span className="text-xs text-foreground-faint mt-0.5 block">
                    {packageInfo?.tagline}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="text-accent mt-0.5" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">City Location</span>
                  <span className="text-foreground font-semibold mt-0.5 block">
                    {CITY_LABELS[booking.city] || booking.city}
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3 border-t border-white/4 pt-4">
                <MapPin className="text-accent mt-0.5" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Venue Address</span>
                  <span className="text-foreground font-medium mt-1 block leading-relaxed">
                    {booking.venueAddress}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          <div className="bg-surface border border-white/8 rounded-2xl p-6 md:p-8 space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-widest text-foreground-faint border-b border-white/8 pb-3">
              Special Requests
            </h3>
            <p className="text-sm text-foreground-muted leading-relaxed italic">
              {booking.specialRequests ? `"${booking.specialRequests}"` : "No special requests specified."}
            </p>
          </div>
        </div>

        {/* Right column: Action Panel / Notes */}
        <div className="space-y-6">
          {/* Metadata info */}
          <div className="bg-surface border border-white/8 rounded-2xl p-6 space-y-4 text-xs font-mono">
            <div>
              <div className="flex items-center gap-2 text-foreground-muted">
                <Clock size={14} />
                <span>SUBMITTED:</span>
              </div>
              <span className="text-foreground font-semibold block mt-1">{createdDate}</span>
            </div>

            {booking.ownerNotifiedAt && (
              <div className="border-t border-white/4 pt-3">
                <div className="flex items-center gap-2 text-foreground-muted">
                  <CheckCircle size={14} className="text-green-500" />
                  <span>OWNER NOTIFIED:</span>
                </div>
                <span className="text-foreground font-semibold block mt-1">
                  {new Date(booking.ownerNotifiedAt).toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {booking.customerConfirmedAt && (
              <div className="border-t border-white/4 pt-3">
                <div className="flex items-center gap-2 text-foreground-muted">
                  <CheckCircle size={14} className="text-green-500" />
                  <span>CUSTOMER CONFIRMED:</span>
                </div>
                <span className="text-foreground font-semibold block mt-1">
                  {new Date(booking.customerConfirmedAt).toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {booking.customerRejectedAt && (
              <div className="border-t border-white/4 pt-3">
                <div className="flex items-center gap-2 text-foreground-muted">
                  <XCircle size={14} className="text-red-500" />
                  <span>CUSTOMER REJECTED:</span>
                </div>
                <span className="text-foreground font-semibold block mt-1">
                  {new Date(booking.customerRejectedAt).toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </div>

          {/* Action Panel (PENDING only) */}
          {booking.status === "PENDING" && (
            <div className="bg-surface border border-white/8 rounded-2xl p-6 space-y-6">
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-foreground-faint block mb-2">
                  Owner Note (Optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Internal note for your records..."
                  rows={4}
                  className="w-full bg-surface-raised border border-white/8 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-foreground-faint focus:outline-none focus:border-white/20 resize-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setDialogType("accept")}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-green-600 hover:bg-green-500 text-white font-bold rounded-full cursor-pointer transition-all duration-150 active:scale-[0.98]"
                >
                  <Check size={18} weight="bold" />
                  Accept Booking
                </button>

                <button
                  onClick={() => setDialogType("decline")}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-400 font-bold rounded-full cursor-pointer transition-all duration-150 active:scale-[0.98]"
                >
                  <X size={18} weight="bold" />
                  Decline Inquiry
                </button>
              </div>
            </div>
          )}

          {/* Owner Note Display (Completed bookings) */}
          {booking.status !== "PENDING" && (
            <div className="bg-surface border border-white/8 rounded-2xl p-6 space-y-4">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-foreground-faint mb-2">
                  Internal Note
                </h4>
                {booking.ownerNote ? (
                  <p className="text-sm text-foreground-muted leading-relaxed whitespace-pre-wrap">
                    {booking.ownerNote}
                  </p>
                ) : (
                  <p className="text-xs text-foreground-faint italic">No internal note added.</p>
                )}
              </div>

              {/* Allow updating the note even if status is not pending */}
              <div className="border-t border-white/4 pt-4 space-y-3">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Update internal note..."
                  rows={2}
                  className="w-full bg-surface-raised border border-white/8 rounded-xl px-3 py-2 text-xs text-foreground placeholder:text-foreground-faint focus:outline-none focus:border-white/20 resize-none transition-colors"
                />
                <button
                  onClick={async () => {
                    if (!note.trim()) return;
                    try {
                      await updateMutation.mutateAsync({
                        bookingId: id,
                        status: booking.status as any,
                        ownerNote: note,
                      });
                      toast.success("Note updated successfully.");
                      setNote("");
                    } catch (err: any) {
                      toast.error("Failed to update note.");
                    }
                  }}
                  className="px-3 py-1.5 bg-white/4 hover:bg-white/8 border border-white/8 text-xs font-semibold rounded-lg text-foreground-muted hover:text-foreground cursor-pointer transition-all"
                >
                  Save Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmActionDialog
        open={dialogType === "accept"}
        onClose={() => setDialogType(null)}
        onConfirm={() => handleAction("ACCEPTED")}
        title="Accept Booking inquiry?"
        description={`This will confirm the Neapolitan pizza catering booking for ${booking.customerName} on ${formattedDate}. An email confirmation will be sent automatically.`}
        confirmText="Confirm & Accept"
        variant="success"
        isLoading={updateMutation.isPending}
      />

      <ConfirmActionDialog
        open={dialogType === "decline"}
        onClose={() => setDialogType(null)}
        onConfirm={() => handleAction("REJECTED")}
        title="Decline Booking inquiry?"
        description={`Are you sure you want to decline the request from ${booking.customerName}? An email notifying the customer will be sent.`}
        confirmText="Decline Inquiry"
        variant="destructive"
        isLoading={updateMutation.isPending}
      />

      <ConfirmActionDialog
        open={dialogType === "reset"}
        onClose={() => setDialogType(null)}
        onConfirm={() => handleAction("PENDING")}
        title="Reset Booking Status to Pending?"
        description={`This will set the status back to Pending Review and clear confirmation/rejection timers for ${booking.customerName}.`}
        confirmText="Reset to Pending"
        variant="destructive"
        isLoading={updateMutation.isPending}
      />
    </motion.div>
  );
}
