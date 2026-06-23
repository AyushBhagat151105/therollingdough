import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "motion/react";
import * as Icons from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface StatsCardProps {
  label: string;
  value: number;
  icon: keyof typeof Icons;
  variant?: "default" | "warning" | "success" | "destructive";
  note?: string;
  className?: string;
}

export function StatsCard({
  label,
  value,
  icon,
  variant = "default",
  note,
  className,
}: StatsCardProps) {
  const IconComponent = Icons[icon] as React.ComponentType<any>;
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    // Only animate on mount once per value
    const controls = animate(count, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1], // sleeker easeOutExpo
    });
    return () => controls.stop();
  }, [value, count]);

  const borderColors = {
    default: "border-white/8 focus-within:border-white/20",
    warning: "border-amber-500/20 focus-within:border-amber-500/40",
    success: "border-green-500/20 focus-within:border-green-500/40",
    destructive: "border-red-500/20 focus-within:border-red-500/40",
  }[variant];

  const iconColors = {
    default: "text-foreground-faint bg-white/4",
    warning: "text-amber-400 bg-amber-500/10",
    success: "text-green-400 bg-green-500/10",
    destructive: "text-red-400 bg-red-500/10",
  }[variant];

  return (
    <div
      className={cn(
        "bg-surface border rounded-2xl p-6 relative flex flex-col justify-between transition-all duration-300",
        borderColors,
        className
      )}
    >
      {/* Top row */}
      <div className="flex justify-between items-start">
        <span className="text-xs font-mono uppercase tracking-wider text-foreground-muted">
          {label}
        </span>
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border border-white/4", iconColors)}>
          {IconComponent && <IconComponent size={20} weight="duotone" />}
        </div>
      </div>

      {/* Value */}
      <div className="mt-4">
        <h3 className="text-5xl font-extrabold text-foreground tracking-tight font-mono">
          <motion.span>{rounded}</motion.span>
        </h3>
        {note && (
          <p
            className={cn(
              "text-xs font-mono mt-2 tracking-wide",
              variant === "warning" && "text-amber-400/80",
              variant === "success" && "text-green-400/80",
              variant === "destructive" && "text-red-400/80",
              variant === "default" && "text-foreground-faint"
            )}
          >
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
