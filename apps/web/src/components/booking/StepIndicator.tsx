import { Calendar, User, MapPin, FileText } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type StepIndicatorProps = {
  currentStep: number;
};

const STEPS = [
  { number: 1, label: "Event", icon: Calendar },
  { number: 2, label: "Contact", icon: User },
  { number: 3, label: "Venue", icon: MapPin },
  { number: 4, label: "Review", icon: FileText },
];

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="w-full bg-surface/50 border border-white/8 rounded-2xl p-4 md:p-6 mb-8 backdrop-blur-md">
      {/* Desktop Stepper */}
      <div className="hidden sm:flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute left-[10%] right-[10%] top-1/2 -translate-y-1/2 h-0.5 bg-white/10 z-0">
          <div
            className="h-full bg-accent transition-all duration-300 ease-out shadow-[0_0_12px_oklch(0.65_0.22_32/0.4)]"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {/* Step Nodes */}
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;

          return (
            <div
              key={step.number}
              className="flex flex-col items-center relative z-10 w-[20%]"
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  isCompleted && "bg-accent border-accent text-background shadow-[0_0_16px_oklch(0.65_0.22_32/0.35)]",
                  isActive && "bg-background border-accent text-accent shadow-[0_0_16px_oklch(0.65_0.22_32/0.25)]",
                  !isActive && !isCompleted && "bg-surface border-white/10 text-foreground-faint"
                )}
              >
                <Icon size={20} weight={isCompleted || isActive ? "bold" : "regular"} />
              </div>
              <span
                className={cn(
                  "text-xs font-mono uppercase tracking-wider mt-3 transition-colors duration-300",
                  isActive || isCompleted ? "text-foreground font-semibold" : "text-foreground-faint"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile Stepper */}
      <div className="sm:hidden flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-accent">
            Step {currentStep} of {STEPS.length}
          </span>
          <span className="text-sm font-semibold text-foreground mt-0.5">
            {STEPS[currentStep - 1].label} Details
          </span>
        </div>
        {/* Progress Circle or Bar */}
        <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-300 ease-out"
            style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
