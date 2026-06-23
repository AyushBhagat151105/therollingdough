import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CreateBookingInput } from "@/lib/schemas/booking";

type BookingStep = 1 | 2 | 3 | 4;

type BookingStore = {
  currentStep: BookingStep;
  formData: Partial<CreateBookingInput>;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setStep: (step: BookingStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data: Partial<CreateBookingInput>) => void;
  setSubmitting: (val: boolean) => void;
  setError: (msg: string | null) => void;
  reset: () => void;
};

const initialState = {
  currentStep: 1 as BookingStep,
  formData: {},
  isSubmitting: false,
  error: null,
};

export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      ...initialState,

      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((s) => ({ currentStep: Math.min(4, s.currentStep + 1) as BookingStep })),
      prevStep: () => set((s) => ({ currentStep: Math.max(1, s.currentStep - 1) as BookingStep })),
      updateFormData: (data) => set((s) => ({ formData: { ...s.formData, ...data } })),
      setSubmitting: (val) => set({ isSubmitting: val }),
      setError: (msg) => set({ error: msg }),
      reset: () => set(initialState),
    }),
    {
      name: "pizza-booking-draft",
      // Only persist formData and currentStep (not UI states like isSubmitting or error)
      partialize: (s) => ({ formData: s.formData, currentStep: s.currentStep }),
    }
  )
);
