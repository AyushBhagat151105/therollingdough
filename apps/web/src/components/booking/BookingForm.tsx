import { AnimatePresence, motion } from "motion/react";
import { useBookingStore } from "@/stores/booking-store";
import { StepIndicator } from "@/components/booking/StepIndicator";
import { EventStep } from "@/components/booking/steps/EventStep";
import { ContactStep } from "@/components/booking/steps/ContactStep";
import { VenueStep } from "@/components/booking/steps/VenueStep";
import { ReviewStep } from "@/components/booking/steps/ReviewStep";

export function BookingForm() {
  const currentStep = useBookingStore((s) => s.currentStep);

  return (
    <div className="w-full">
      {/* Visual Header */}
      <div className="text-center mb-10">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-accent">
          Catering Inquiry
        </span>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mt-2 mb-3 font-sans">
          Bring the wood-fire to you.
        </h1>
        <p className="text-foreground-muted text-sm md:text-base max-w-md mx-auto">
          Choose your package, tell us about your event, and request a booking in 4 simple steps.
        </p>
      </div>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Glassmorphic Form Card Wrapper */}
      <div className="w-full bg-surface/40 border border-white/8 rounded-3xl p-6 md:p-10 backdrop-blur-md relative overflow-hidden shadow-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentStep === 1 && <EventStep />}
            {currentStep === 2 && <ContactStep />}
            {currentStep === 3 && <VenueStep />}
            {currentStep === 4 && <ReviewStep />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
