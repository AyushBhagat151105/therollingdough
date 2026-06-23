import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useBookings } from "@/lib/queries/bookings";
import { BookingStatusBadge } from "@/components/dashboard/BookingStatusBadge";
import { EVENT_TYPE_LABELS, CITY_LABELS, formatBookingRef, formatPhone } from "@/lib/booking-labels";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarX, Funnel, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion } from "motion/react";

const bookingsSearchSchema = z.object({
  status: z.enum(["ALL", "PENDING", "ACCEPTED", "REJECTED", "CANCELLED"]).catch("ALL"),
  city: z.enum(["ALL", "AHMEDABAD", "NADIAD", "ANAND", "VADODARA"]).catch("ALL"),
  page: z.number().catch(1),
});

export const Route = createFileRoute("/dashboard/bookings/")({
  validateSearch: bookingsSearchSchema,
  component: BookingsList,
});

function BookingsList() {
  const { status, city, page } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const limit = 15; // Bookings per page

  const { data: bookingsData, isLoading } = useBookings({
    status: status === "ALL" ? undefined : status,
    city: city === "ALL" ? undefined : city,
    page,
    limit,
  });

  const bookings = bookingsData?.bookings || [];
  const totalCount = bookingsData?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  const handleFilterChange = (key: "status" | "city" | "page", value: any) => {
    navigate({
      search: (prev: any) => ({
        ...prev,
        [key]: value,
        // Reset page on filter change
        ...(key !== "page" ? { page: 1 } : {}),
      }),
    });
  };

  const clearFilters = () => {
    navigate({
      search: {
        status: "ALL",
        city: "ALL",
        page: 1,
      },
    });
  };

  const hasActiveFilters = status !== "ALL" || city !== "ALL";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Bookings Management
          </h2>
          <p className="text-foreground-muted text-sm mt-1">
            Review, filter, and update catering client requests.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-white/8 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-foreground-muted text-sm font-medium mr-2">
            <Funnel size={16} />
            <span>Filters:</span>
          </div>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="bg-surface-raised border border-white/8 hover:border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent transition-colors cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="ACCEPTED">Confirmed</option>
            <option value="REJECTED">Declined</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          {/* City Filter */}
          <select
            value={city}
            onChange={(e) => handleFilterChange("city", e.target.value)}
            className="bg-surface-raised border border-white/8 hover:border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent transition-colors cursor-pointer"
          >
            <option value="ALL">All Cities</option>
            <option value="AHMEDABAD">Ahmedabad</option>
            <option value="NADIAD">Nadiad</option>
            <option value="ANAND">Anand</option>
            <option value="VADODARA">Vadodara</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="self-start md:self-auto px-4 py-2.5 bg-white/4 hover:bg-white/8 text-foreground-muted hover:text-foreground text-xs font-semibold rounded-xl border border-white/8 transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Main Table Card */}
      <div className="bg-surface border border-white/8 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-14 h-14 bg-white/4 border border-white/8 rounded-full flex items-center justify-center text-foreground-faint mb-4">
              <CalendarX size={24} />
            </div>
            <h4 className="text-base font-semibold text-foreground">No bookings found</h4>
            <p className="text-sm text-foreground-faint mt-1 max-w-sm">
              We couldn't find any pizza catering inquiries matching the selected filters.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-5 px-5 py-2.5 bg-accent text-background font-bold rounded-full hover:bg-accent/90 active:scale-95 transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/8 text-[11px] font-mono uppercase tracking-wider text-foreground-faint">
                    <th className="py-4 px-6 font-semibold">Status</th>
                    <th className="py-4 px-6 font-semibold">Reference</th>
                    <th className="py-4 px-6 font-semibold">Customer</th>
                    <th className="py-4 px-6 font-semibold">Event Type</th>
                    <th className="py-4 px-6 font-semibold">Date</th>
                    <th className="py-4 px-6 font-semibold">Guests</th>
                    <th className="py-4 px-6 font-semibold">City</th>
                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4">
                  {bookings.map((booking) => {
                    const eventDate = new Date(booking.eventDate);
                    const formattedDate = eventDate.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "2-digit",
                    });

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-white/2 transition-colors text-foreground-muted hover:text-foreground group"
                      >
                        <td className="py-4 px-6">
                          <BookingStatusBadge status={booking.status as any} />
                        </td>
                        <td className="py-4 px-6 font-mono text-xs text-foreground font-semibold">
                          {formatBookingRef(booking.id)}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-semibold text-foreground text-sm">
                            {booking.customerName}
                          </div>
                          <div className="text-xs text-foreground-faint font-mono mt-0.5">
                            {formatPhone(booking.customerPhone)}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          {EVENT_TYPE_LABELS[booking.eventType] || booking.eventType}
                        </td>
                        <td className="py-4 px-6 font-mono text-xs">
                          {formattedDate}
                        </td>
                        <td className="py-4 px-6 font-mono text-xs">
                          {booking.guestCount}
                        </td>
                        <td className="py-4 px-6">
                          {CITY_LABELS[booking.city] || booking.city}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Link
                            to="/dashboard/bookings/$id"
                            params={{ id: booking.id }}
                            className="inline-flex items-center justify-center px-4 py-2 bg-surface-raised border border-white/8 text-xs font-semibold rounded-full hover:bg-white/5 active:scale-95 transition-all"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="md:hidden divide-y divide-white/4">
              {bookings.map((booking) => {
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
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-foreground font-semibold">
                          {formatBookingRef(booking.id)}
                        </span>
                        <span className="text-[10px] text-foreground-faint font-mono bg-white/4 px-1.5 py-0.5 rounded">
                          {CITY_LABELS[booking.city] || booking.city}
                        </span>
                      </div>
                      <BookingStatusBadge status={booking.status as any} />
                    </div>

                    <div className="grid grid-cols-2 gap-y-3 text-xs">
                      <div>
                        <span className="text-foreground-faint block text-[10px] uppercase font-mono tracking-wider mb-0.5">Client</span>
                        <span className="font-semibold text-foreground">{booking.customerName}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-foreground-faint block text-[10px] uppercase font-mono tracking-wider mb-0.5">Event Type</span>
                        <span className="font-medium text-foreground">{EVENT_TYPE_LABELS[booking.eventType] || booking.eventType}</span>
                      </div>
                      <div>
                        <span className="text-foreground-faint block text-[10px] uppercase font-mono tracking-wider mb-0.5">Date</span>
                        <span className="font-mono text-foreground">{formattedDate}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-foreground-faint block text-[10px] uppercase font-mono tracking-wider mb-0.5">Guests</span>
                        <span className="font-mono text-foreground">{booking.guestCount} guests</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="border-t border-white/8 px-6 py-4 flex items-center justify-between">
                <span className="text-xs text-foreground-faint font-mono">
                  Showing {bookings.length} of {totalCount} records
                </span>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleFilterChange("page", page - 1)}
                    disabled={page === 1}
                    className="w-10 h-10 border border-white/8 rounded-full flex items-center justify-center hover:bg-white/5 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    aria-label="Previous page"
                  >
                    <CaretLeft size={16} />
                  </button>

                  <span className="text-xs font-mono text-foreground font-semibold">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    onClick={() => handleFilterChange("page", page + 1)}
                    disabled={page === totalPages}
                    className="w-10 h-10 border border-white/8 rounded-full flex items-center justify-center hover:bg-white/5 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    aria-label="Next page"
                  >
                    <CaretRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
