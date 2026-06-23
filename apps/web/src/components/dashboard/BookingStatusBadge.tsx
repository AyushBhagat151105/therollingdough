import { cn } from "@/lib/utils";

type BookingStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";

interface BookingStatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export function BookingStatusBadge({ status, className }: BookingStatusBadgeProps) {
  const label = {
    PENDING: "Pending Review",
    ACCEPTED: "Confirmed",
    REJECTED: "Declined",
    CANCELLED: "Cancelled",
  }[status];

  const styles = {
    PENDING: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    ACCEPTED: "bg-green-500/15 text-green-400 border-green-500/30",
    REJECTED: "bg-red-500/15 text-red-400 border-red-500/30",
    CANCELLED: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  }[status];

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border font-sans tracking-wide shrink-0",
        styles,
        className
      )}
    >
      {label}
    </span>
  );
}
