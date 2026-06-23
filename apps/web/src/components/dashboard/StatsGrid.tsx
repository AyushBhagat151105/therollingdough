import { StatsCard } from "./StatsCard";

interface StatsGridProps {
  stats: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
    today: number;
  };
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {/* Total Bookings */}
      <StatsCard
        label="Total Bookings"
        value={stats.total}
        icon="Folder"
        variant="default"
        className="col-span-1"
      />

      {/* Pending Action Required */}
      <StatsCard
        label="Pending Review"
        value={stats.pending}
        icon="Clock"
        variant={stats.pending > 0 ? "warning" : "default"}
        note={stats.pending > 0 ? "⚠ Action Required" : "✓ All caught up"}
        className="col-span-1"
      />

      {/* Confirmed / Accepted */}
      <StatsCard
        label="Accepted Bookings"
        value={stats.accepted}
        icon="CheckCircle"
        variant="success"
        note="✓ Confirmed events"
        className="col-span-1"
      />

      {/* Today's Requests */}
      <StatsCard
        label="Today's Requests"
        value={stats.today}
        icon="Sparkle"
        variant={stats.today > 0 ? "success" : "default"}
        note={`${stats.today} new requests received today`}
        className="col-span-1 sm:col-span-2"
      />

      {/* Declined / Rejected */}
      <StatsCard
        label="Declined Bookings"
        value={stats.rejected}
        icon="XCircle"
        variant="destructive"
        className="col-span-1"
      />
    </div>
  );
}
