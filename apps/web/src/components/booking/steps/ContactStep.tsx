import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBookingStore } from "@/stores/booking-store";
import { contactInfoSchema, type ContactInfoInput } from "@/lib/schemas/booking";
import { CaretLeft, CaretRight, User, Envelope, Phone } from "@phosphor-icons/react";

export function ContactStep() {
  const { formData, updateFormData, nextStep, prevStep } = useBookingStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContactInfoInput>({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: {
      customerName: formData.customerName || "",
      customerEmail: formData.customerEmail || "",
      customerPhone: formData.customerPhone || "",
    },
  });

  const customerPhone = watch("customerPhone");

  const onSubmit = (data: ContactInfoInput) => {
    updateFormData(data);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-1 tracking-tight">Contact Information</h2>
        <p className="text-foreground-muted text-sm">Where can we send your booking details?</p>
      </div>

      <div className="space-y-5">
        {/* Customer Name */}
        <div className="space-y-1.5">
          <label htmlFor="customerName" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <User size={14} className="text-accent" />
            Your Full Name
          </label>
          <input
            id="customerName"
            type="text"
            required
            {...register("customerName")}
            placeholder="John Doe"
            className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground
                       focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
          />
          {errors.customerName && <p className="text-red-400 text-xs mt-1">{errors.customerName.message}</p>}
        </div>

        {/* Customer Email */}
        <div className="space-y-1.5">
          <label htmlFor="customerEmail" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Envelope size={14} className="text-accent" />
            Email Address
          </label>
          <input
            id="customerEmail"
            type="email"
            required
            {...register("customerEmail")}
            placeholder="john@example.com"
            className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground
                       focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
          />
          {errors.customerEmail && <p className="text-red-400 text-xs mt-1">{errors.customerEmail.message}</p>}
        </div>

        {/* Customer Phone */}
        <div className="space-y-1.5">
          <label htmlFor="customerPhone" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Phone size={14} className="text-accent" />
            Mobile Number
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-foreground-faint font-mono">
              +91
            </span>
            <input
              id="customerPhone"
              type="tel"
              required
              maxLength={10}
              value={customerPhone}
              onChange={(e) => setValue("customerPhone", e.target.value.replace(/\D/g, "").slice(0, 10), { shouldValidate: true })}
              placeholder="9876543210"
              className="w-full pl-14 pr-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground font-mono
                         focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
            />
          </div>
          {errors.customerPhone && <p className="text-red-400 text-xs mt-1">{errors.customerPhone.message}</p>}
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
          Next Details
          <CaretRight size={16} weight="bold" />
        </button>
      </div>
    </form>
  );
}
