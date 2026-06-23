import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useBookingStore } from "@/stores/booking-store";
import { createBookingSchema } from "@/lib/schemas/booking";
import { createBooking } from "@/functions/bookings";
import { EVENT_TYPE_LABELS, CITY_LABELS, PACKAGE_DETAILS, formatEventDateTime, formatPhone } from "@/lib/booking-labels";
import { CaretLeft, Check, Warning, Calendar, MapPin, User, PencilSimple } from "@phosphor-icons/react";

export function ReviewStep() {
  const navigate = useNavigate();
  const { formData, setStep, prevStep, setSubmitting, isSubmitting, setError, error } = useBookingStore();
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setError(null);
    setSubmitting(true);

    // Validate the complete schema
    const result = createBookingSchema.safeParse(formData);
    if (!result.success) {
      setLocalError("Some booking details are missing or invalid. Please check previous steps.");
      setSubmitting(false);
      return;
    }

    try {
      // Call the public server function
      const response = await createBooking({ data: result.data });

      setSubmitting(false);

      if (response.success && response.bookingId) {
        navigate({
          to: "/book/success",
          search: { id: response.bookingId },
        });
      } else {
        setLocalError("Failed to submit booking. Please try again.");
      }
    } catch (err: any) {
      setSubmitting(false);
      setLocalError(err.message || "An unexpected error occurred. Please try again.");
    }
  };

  const formattedDate = formData.eventDate && formData.eventTime
    ? formatEventDateTime(formData.eventDate, formData.eventTime)
    : "";

  const pkg = formData.package ? PACKAGE_DETAILS[formData.package] : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-1 tracking-tight">Review details</h2>
        <p className="text-foreground-muted text-sm">Please verify your details before submitting</p>
      </div>

      <div className="space-y-6">
        {/* Error message */}
        {(localError || error) && (
          <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <Warning size={18} />
            <span>{localError || error}</span>
          </div>
        )}

        {/* Section 1: Event Details */}
        <div className="bg-surface/50 border border-white/6 rounded-2xl p-5 relative">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="absolute top-5 right-5 text-foreground-faint hover:text-accent transition-colors flex items-center gap-1 text-xs cursor-pointer"
            aria-label="Edit event details"
          >
            <PencilSimple size={14} />
            <span>Edit</span>
          </button>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="text-accent" size={18} />
            <h3 className="text-sm font-mono uppercase tracking-wider text-foreground-muted">Event Details</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-foreground-faint text-xs block">Event Type</span>
              <span className="text-foreground font-medium">{formData.eventType && EVENT_TYPE_LABELS[formData.eventType]}</span>
            </div>
            <div>
              <span className="text-foreground-faint text-xs block">Date &amp; Time</span>
              <span className="text-foreground font-medium">{formattedDate}</span>
            </div>
            <div>
              <span className="text-foreground-faint text-xs block">Guest Count</span>
              <span className="text-foreground font-medium">{formData.guestCount} guests</span>
            </div>
            <div>
              <span className="text-foreground-faint text-xs block">Event City</span>
              <span className="text-foreground font-medium">{formData.city && CITY_LABELS[formData.city]}</span>
            </div>
            {pkg && (
              <div className="sm:col-span-2 pt-2">
                <span className="text-foreground-faint text-xs block">Package Selected</span>
                <span className="text-foreground font-medium">{pkg.name} &mdash; </span>
                <span className="text-foreground-muted text-xs">{pkg.tagline}</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Contact Info */}
        <div className="bg-surface/50 border border-white/6 rounded-2xl p-5 relative">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="absolute top-5 right-5 text-foreground-faint hover:text-accent transition-colors flex items-center gap-1 text-xs cursor-pointer"
            aria-label="Edit contact details"
          >
            <PencilSimple size={14} />
            <span>Edit</span>
          </button>
          <div className="flex items-center gap-2 mb-4">
            <User className="text-accent" size={18} />
            <h3 className="text-sm font-mono uppercase tracking-wider text-foreground-muted">Contact Info</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-foreground-faint text-xs block">Name</span>
              <span className="text-foreground font-medium">{formData.customerName}</span>
            </div>
            <div>
              <span className="text-foreground-faint text-xs block">Email Address</span>
              <span className="text-foreground font-medium">{formData.customerEmail}</span>
            </div>
            <div>
              <span className="text-foreground-faint text-xs block">Mobile Number</span>
              <span className="text-foreground font-medium font-mono">
                {formData.customerPhone && "+91 " + formatPhone(formData.customerPhone)}
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Venue & Notes */}
        <div className="bg-surface/50 border border-white/6 rounded-2xl p-5 relative">
          <button
            type="button"
            onClick={() => setStep(3)}
            className="absolute top-5 right-5 text-foreground-faint hover:text-accent transition-colors flex items-center gap-1 text-xs cursor-pointer"
            aria-label="Edit venue details"
          >
            <PencilSimple size={14} />
            <span>Edit</span>
          </button>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="text-accent" size={18} />
            <h3 className="text-sm font-mono uppercase tracking-wider text-foreground-muted">Venue Details</h3>
          </div>
          <div className="space-y-4 text-sm">
            <div>
              <span className="text-foreground-faint text-xs block">Venue Address</span>
              <span className="text-foreground font-medium whitespace-pre-wrap">{formData.venueAddress}</span>
            </div>
            {formData.specialRequests && (
              <div>
                <span className="text-foreground-faint text-xs block">Special Requests</span>
                <span className="text-foreground font-medium whitespace-pre-wrap">{formData.specialRequests}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-6 border-t border-white/8 flex justify-between">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={prevStep}
          className="flex items-center gap-2 px-6 py-3 bg-surface border border-white/8 text-foreground font-semibold rounded-full
                     transition-all duration-150 ease-out hover:bg-white/5 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
        >
          <CaretLeft size={16} weight="bold" />
          Back
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-8 py-3.5 bg-accent text-background font-semibold rounded-full
                     transition-all duration-150 ease-out hover:bg-accent-bright active:scale-[0.98]
                     disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <span className="inline-block w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              Confirm &amp; Book
              <Check size={16} weight="bold" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
