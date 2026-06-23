import { createFileRoute, Link } from "@tanstack/react-router";
import { useBookingStats, useBookings } from "@/lib/queries/bookings";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { BookingStatusBadge } from "@/components/dashboard/BookingStatusBadge";
import { EVENT_TYPE_LABELS, formatBookingRef, formatPhone } from "@/lib/booking-labels";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, CalendarX } from "@phosphor-icons/react";
import { motion } from "motion/react";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardOverview,
});

function DashboardOverview() {
  const { data: stats, isLoading: statsLoading } = useBookingStats();
  const { data: bookingsData, isLoading: bookingsLoading } = useBookings({ limit: 5 });

  const recentBookings = bookingsData?.bookings || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Catering Dashboard
        </h2>
        <p className="text-foreground-muted text-sm mt-1">
          Monitor your live pizza catering inquiry funnel.
        </p>
      </div>

      {/* Stats Bento Grid */}
      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[148px] rounded-2xl" />
          <Skeleton className="h-[148px] rounded-2xl" />
          <Skeleton className="h-[148px] rounded-2xl" />
          <Skeleton className="h-[148px] lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-[148px] rounded-2xl" />
        </div>
      ) : stats ? (
        <StatsGrid stats={stats} />
      ) : (
        <div className="p-6 bg-surface border border-white/8 rounded-2xl text-center text-foreground-muted">
          Failed to load statistics.
        </div>
      )}

      {/* Recent Bookings Section */}
      <div className="bg-surface border border-white/8 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div>
            <h3 className="font-bold text-base text-foreground">Recent Requests</h3>
            <p className="text-xs text-foreground-faint mt-0.5">The latest pizza inquiries</p>
          </div>
          <Link
            to="/dashboard/bookings"
            search={{ status: "ALL", city: "ALL", page: 1 }}
            className="flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline group"
          >
            <span>View All</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {bookingsLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-12 h-12 bg-white/4 border border-white/8 rounded-full flex items-center justify-center text-foreground-faint mb-4">
              <CalendarX size={22} />
            </div>
            <h4 className="text-sm font-semibold text-foreground">No bookings yet</h4>
            <p className="text-xs text-foreground-faint mt-1 max-w-xs">
              When clients request Neapolitan pizza catering, they will show up here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/8 text-[11px] font-mono uppercase tracking-wider text-foreground-faint">
                    <th className="py-4 px-6 font-semibold">Ref</th>
                    <th className="py-4 px-6 font-semibold">Customer</th>
                    <th className="py-4 px-6 font-semibold">Event Type</th>
                    <th className="py-4 px-6 font-semibold">Date</th>
                    <th className="py-4 px-6 font-semibold text-center">Status</th>
                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4">
                  {recentBookings.map((booking) => {
                    const eventDate = new Date(booking.eventDate);
                    const formattedDate = eventDate.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "2-digit",
                    });

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-white/2 transition-colors group text-foreground-muted hover:text-foreground"
                      >
                        <td className="py-3.5 px-6 font-mono text-xs text-foreground font-semibold">
                          {formatBookingRef(booking.id)}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-foreground text-sm">
                            {booking.customerName}
                          </div>
                          <div className="text-xs text-foreground-faint font-mono mt-0.5">
                            {formatPhone(booking.customerPhone)}
                          </div>
                        </td>
                        <td className="py-3.5 px-6">
                          {EVENT_TYPE_LABELS[booking.eventType] || booking.eventType}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-xs">
                          {formattedDate}
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <BookingStatusBadge status={booking.status as any} />
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <Link
                            to="/dashboard/bookings/$id"
                            params={{ id: booking.id }}
                            className="inline-flex items-center justify-center px-4 py-2 bg-surface-raised border border-white/8 text-xs font-semibold rounded-full hover:bg-white/5 active:scale-95 transition-all"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-white/4">
              {recentBookings.map((booking) => {
                const eventDate = new Date(booking.eventDate);
                const formattedDate = eventDate.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "2-digit",
                });
                return (
                  <Link
                    key={booking.id}
                    to="/dashboard/bookings/$id"
                    params={{ id: booking.id }}
                    className="block p-5 hover:bg-white/2 active:bg-white/4 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono text-xs text-foreground font-semibold">
                        {formatBookingRef(booking.id)}
                      </span>
                      <BookingStatusBadge status={booking.status as any} />
                    </div>

                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="font-semibold text-foreground text-sm">
                          {booking.customerName}
                        </div>
                        <div className="text-xs text-foreground-faint mt-1">
                          {EVENT_TYPE_LABELS[booking.eventType] || booking.eventType}
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className="text-xs text-foreground-muted">
                          {formattedDate}
                        </div>
                        <div className="text-[11px] text-foreground-faint mt-1">
                          {booking.guestCount} guests
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
