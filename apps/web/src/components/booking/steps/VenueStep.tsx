import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBookingStore } from "@/stores/booking-store";
import { venueDetailsSchema, type VenueDetailsInput } from "@/lib/schemas/booking";
import { CaretLeft, CaretRight, MapPin, Note } from "@phosphor-icons/react";

export function VenueStep() {
  const { formData, updateFormData, nextStep, prevStep } = useBookingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VenueDetailsInput>({
    resolver: zodResolver(venueDetailsSchema),
    defaultValues: {
      venueAddress: formData.venueAddress || "",
      specialRequests: formData.specialRequests || "",
    },
  });

  const onSubmit = (data: VenueDetailsInput) => {
    updateFormData(data);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-1 tracking-tight">Venue &amp; Special Requests</h2>
        <p className="text-foreground-muted text-sm">Where will the magic happen and any special requests?</p>
      </div>

      <div className="space-y-5">
        {/* Venue Address */}
        <div className="space-y-1.5">
          <label htmlFor="venueAddress" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <MapPin size={14} className="text-accent" />
            Full Venue Address
          </label>
          <textarea
            id="venueAddress"
            required
            rows={4}
            {...register("venueAddress")}
            placeholder="Please enter the complete address including landmarks..."
            className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground placeholder:text-foreground-faint
                       focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150 resize-none"
          />
          {errors.venueAddress && <p className="text-red-400 text-xs mt-1">{errors.venueAddress.message}</p>}
        </div>

        {/* Special Requests */}
        <div className="space-y-1.5">
          <label htmlFor="specialRequests" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Note size={14} className="text-accent" />
            Special Requests &amp; Setup Notes (Optional)
          </label>
          <textarea
            id="specialRequests"
            rows={4}
            {...register("specialRequests")}
            placeholder="Dietary requests, access to the lawn/terrace, power requirements, or specific timings..."
            className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground placeholder:text-foreground-faint
                       focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150 resize-none"
          />
          {errors.specialRequests && <p className="text-red-400 text-xs mt-1">{errors.specialRequests.message}</p>}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-6 border-t border-white/8 flex justify-between">
        <button
          type="button"
          onClick={prevStep}
          className="flex items-center gap-2 px-6 py-3 bg-surface border border-white/8 text-foreground font-semibold rounded-full
                     transition-all duration-150 ease-out hover:bg-white/5 active:scale-[0.98] cursor-pointer"
        >
          <CaretLeft size={16} weight="bold" />
          Back
        </button>

        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 bg-accent text-background font-semibold rounded-full
                     transition-all duration-150 ease-out hover:bg-accent-bright active:scale-[0.98] cursor-pointer"
        >
          Review Booking
          <CaretRight size={16} weight="bold" />
        </button>
      </div>
    </form>
  );
}
