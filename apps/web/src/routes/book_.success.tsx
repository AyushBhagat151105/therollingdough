import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect } from "react";
import { motion } from "motion/react";
import { House, Calendar, MapPin, Users, Package } from "@phosphor-icons/react";
import { useBookingStore } from "@/stores/booking-store";
import { formatEventDateTime, formatPhone, formatBookingRef } from "@/lib/booking-labels";

const successSearchSchema = z.object({
  id: z.string().min(1, "Booking ID is required"),
});

export const Route = createFileRoute("/book_/success")({
  validateSearch: successSearchSchema,
  component: SuccessPage,
});

function SuccessPage() {
  const { id } = Route.useSearch();
  const formData = useBookingStore((s) => s.formData);
  const resetStore = useBookingStore((s) => s.reset);
  const navigate = useNavigate();

  // If no form data exists (e.g. direct URL visit without booking), redirect home
  useEffect(() => {
    if (!formData.customerName) {
      navigate({ to: "/" });
    }
  }, [formData, navigate]);

  const bookingRef = formatBookingRef(id);
  const formattedDate = formData.eventDate && formData.eventTime
    ? formatEventDateTime(formData.eventDate, formData.eventTime)
    : "";

  // Checkmark animation variants
  const pathVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: 0.2, type: "spring" as const, stiffness: 100, damping: 15 },
        opacity: { delay: 0.2, duration: 0.01 }
      }
    }
  };

  const scaleVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { type: "spring" as const, stiffness: 120, damping: 12 }
    }
  };

  return (
    <div className="min-h-dvh bg-background flex flex-col justify-center items-center px-4 py-20 relative overflow-hidden">
      {/* Decorative ambient blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-xl text-center relative z-10">
        {/* Animated Checkmark Icon */}
        <motion.div
          className="w-20 h-20 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center mx-auto mb-8"
          initial="hidden"
          animate="visible"
          variants={scaleVariants}
        >
          <svg
            className="w-10 h-10 text-accent"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M20 6L9 17L4 12"
              variants={pathVariants}
            />
          </svg>
        </motion.div>

        {/* Heading */}
        <motion.h1
          className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-3 font-sans"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          Inquiry Submitted!
        </motion.h1>

        <motion.p
          className="text-foreground-muted text-sm md:text-base max-w-md mx-auto mb-10"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          We've received your booking request. The owner will review your details and reach out shortly.
        </motion.p>

        {/* Booking Card */}
        {formData.customerName && (
          <motion.div
            className="w-full bg-surface border border-white/8 rounded-2xl p-6 md:p-8 text-left mb-8 space-y-6"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex justify-between items-center pb-4 border-b border-white/8">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-foreground-faint">
                  Booking Reference
                </span>
                <p className="text-lg font-bold text-foreground font-mono mt-0.5">{bookingRef}</p>
              </div>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full text-xs font-semibold">
                Pending Review
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="text-accent mt-0.5 shrink-0" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Event Date & Time</span>
                  <span className="text-foreground font-medium">{formattedDate}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="text-accent mt-0.5 shrink-0" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Guest Count</span>
                  <span className="text-foreground font-medium">{formData.guestCount} guests</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package className="text-accent mt-0.5 shrink-0" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Selected Package</span>
                  <span className="text-foreground font-medium">
                    {formData.package === "STANDARD" && "Classic Feast"}
                    {formData.package === "PREMIUM" && "Premium Fire"}
                    {formData.package === "UNLIMITED" && "Unlimited Blaze"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="text-accent mt-0.5 shrink-0" size={18} />
                <div>
                  <span className="text-xs text-foreground-faint block">Event Venue</span>
                  <span className="text-foreground font-medium line-clamp-2">
                    {formData.venueAddress}, {formData.city}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/8">
              <span className="text-xs text-foreground-faint block">Contact Person</span>
              <p className="text-foreground font-medium">
                {formData.customerName} &bull; {formData.customerEmail} &bull; {formData.customerPhone && formatPhone(formData.customerPhone)}
              </p>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >

          <button
            onClick={() => {
              resetStore();
              navigate({ to: "/" });
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-6 py-3.5
                       bg-surface border border-white/8 text-foreground font-semibold rounded-full
                       transition-all duration-150 ease-out hover:bg-white/5
                       active:scale-[0.98] cursor-pointer"
          >
            <House size={20} />
            Back to Home
          </button>
        </motion.div>
      </div>
    </div>
  );
}
