import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useCalendarBookings } from "@/lib/queries/bookings";
import { BookingStatusBadge } from "@/components/dashboard/BookingStatusBadge";
import {
  EVENT_TYPE_LABELS,
  CITY_LABELS,
  formatBookingRef,
} from "@/lib/booking-labels";
import {
  CaretLeft,
  CaretRight,
  Calendar,
  Users,
  MapPin,
  Clock,
  X,
} from "@phosphor-icons/react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/calendar/")({
  component: CalendarPage,
});

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function CalendarPage() {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Range of dates to query
  const startDayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
  const endDayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const { data: bookings = [], isLoading } = useCalendarBookings(startDayStr, endDayStr);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(null);
  };

  // Trailing blank cells from the previous month
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  // Create day cell elements
  const dayCells = [];
  
  // Previous month padding days
  const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    dayCells.push({
      dayNumber: prevMonthLastDay - i,
      isCurrentMonth: false,
      dateString: "",
    });
  }

  // Current month days
  for (let d = 1; d <= lastDay; d++) {
    const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    dayCells.push({
      dayNumber: d,
      isCurrentMonth: true,
      dateString,
    });
  }

  // Filter bookings for a specific YYYY-MM-DD
  const getBookingsForDay = (dateStr: string) => {
    if (!dateStr) return [];
    return bookings.filter((b) => {
      const d = new Date(b.eventDate);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}` === dateStr;
    });
  };

  const selectedDateStr = selectedDay
    ? `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`
    : null;
  const selectedDayBookings = selectedDateStr ? getBookingsForDay(selectedDateStr) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 max-w-6xl relative"
    >
      {/* Calendar Header Nav */}
      <div className="bg-surface border border-white/8 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar size={20} className="text-accent" />
          <h2 className="text-lg font-bold text-foreground">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="w-10 h-10 flex items-center justify-center border border-white/8 hover:bg-white/5 rounded-xl text-foreground transition-all cursor-pointer"
            aria-label="Previous Month"
          >
            <CaretLeft size={16} weight="bold" />
          </button>
          <button
            onClick={() => {
              setCurrentYear(new Date().getFullYear());
              setCurrentMonth(new Date().getMonth());
              setSelectedDay(null);
            }}
            className="px-4 py-2 border border-white/8 hover:bg-white/5 rounded-xl text-xs font-semibold text-foreground transition-all cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handleNextMonth}
            className="w-10 h-10 flex items-center justify-center border border-white/8 hover:bg-white/5 rounded-xl text-foreground transition-all cursor-pointer"
            aria-label="Next Month"
          >
            <CaretRight size={16} weight="bold" />
          </button>
        </div>
      </div>

      {/* Calendar Month Grid */}
      <div className="bg-surface border border-white/8 rounded-2xl overflow-hidden">
        {/* Days of Week Row */}
        <div className="grid grid-cols-7 border-b border-white/8 bg-surface-raised">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-xs font-mono font-semibold uppercase tracking-wider text-foreground-faint"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Day Cells Grid */}
        {isLoading ? (
          <div className="h-96 flex flex-col items-center justify-center text-foreground-muted gap-3 bg-background/20">
            <span className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
            <span className="text-xs font-mono">Loading schedule...</span>
          </div>
        ) : (
          <div className="grid grid-cols-7 auto-rows-[90px] md:auto-rows-[120px] divide-x divide-y divide-white/8 -mt-[1px] -ml-[1px]">
            {dayCells.map((cell, idx) => {
              const dayBookings = cell.isCurrentMonth ? getBookingsForDay(cell.dateString) : [];
              const isToday =
                cell.isCurrentMonth &&
                new Date().getDate() === cell.dayNumber &&
                new Date().getMonth() === currentMonth &&
                new Date().getFullYear() === currentYear;
              const hasAccepted = dayBookings.some((b) => b.status === "ACCEPTED");
              const hasPending = dayBookings.some((b) => b.status === "PENDING");
              const isSelected = cell.isCurrentMonth && selectedDay === cell.dayNumber;

              return (
                <div
                  key={`${cell.dayNumber}-${cell.isCurrentMonth}-${idx}`}
                  onClick={() => {
                    if (cell.isCurrentMonth) {
                      setSelectedDay(cell.dayNumber);
                    }
                  }}
                  className={cn(
                    "p-2 flex flex-col justify-between transition-all select-none relative group",
                    cell.isCurrentMonth
                      ? "bg-surface hover:bg-white/2 cursor-pointer"
                      : "bg-surface/30 text-foreground-faint cursor-default",
                    isSelected && "ring-2 ring-accent ring-inset bg-accent/4 hover:bg-accent/4"
                  )}
                >
                  {/* Day Number and Today Ring */}
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-sm font-semibold font-mono",
                        cell.isCurrentMonth ? "text-foreground" : "text-foreground-faint",
                        isToday &&
                          "w-6 h-6 rounded-full bg-accent text-background flex items-center justify-center font-bold"
                      )}
                    >
                      {cell.dayNumber}
                    </span>

                    {/* Status Dot Indicators (Mobile) */}
                    {cell.isCurrentMonth && dayBookings.length > 0 && (
                      <div className="flex gap-1 md:hidden">
                        {hasAccepted && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                        {hasPending && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                      </div>
                    )}
                  </div>

                  {/* Desktop Bookings List (1-2 item list) */}
                  {cell.isCurrentMonth && dayBookings.length > 0 && (
                    <div className="hidden md:flex flex-col gap-1 overflow-hidden mt-1 text-[10px]">
                      {dayBookings.slice(0, 2).map((booking) => (
                        <div
                          key={booking.id}
                          className={cn(
                            "px-1.5 py-0.5 rounded truncate font-medium border border-transparent",
                            booking.status === "ACCEPTED"
                              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/10"
                              : booking.status === "PENDING"
                                ? "bg-amber-500/10 text-amber-300 border-amber-500/10"
                                : "bg-white/4 text-foreground-muted"
                          )}
                        >
                          <span className="font-bold">{booking.eventTime}</span>{" "}
                          <span>{booking.customerName}</span>
                        </div>
                      ))}
                      {dayBookings.length > 2 && (
                        <span className="text-[9px] font-mono text-foreground-faint pl-1 font-semibold">
                          + {dayBookings.length - 2} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Desktop Hover Quick View Ring */}
                  {cell.isCurrentMonth && dayBookings.length > 0 && !isSelected && (
                    <div className="absolute right-2 bottom-2 md:hidden group-hover:block pointer-events-none">
                      <span className="w-2.5 h-2.5 rounded-full block border border-white/20 bg-accent animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Side drawer for details of selected day */}
      <AnimatePresence>
        {selectedDay && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[90]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDay(null)}
            />

            {/* Slide-over panel */}
            <motion.div
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-surface border-l border-white/8 z-[100] shadow-2xl flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              {/* Header */}
              <div className="h-20 border-b border-white/8 px-6 flex items-center justify-between bg-surface-raised shrink-0">
                <div className="flex items-center gap-2.5">
                  <Calendar size={18} className="text-accent" />
                  <span className="font-semibold text-foreground">
                    {selectedDay} {MONTH_NAMES[currentMonth]} {currentYear}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedDay(null)}
                  className="w-8 h-8 flex items-center justify-center border border-white/8 hover:bg-white/5 rounded-full text-foreground transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Booking Lists */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {selectedDayBookings.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20 text-foreground-faint">
                    <Calendar size={48} className="text-white/5 mb-4" />
                    <h4 className="text-sm font-semibold text-foreground-muted">No Events Scheduled</h4>
                    <p className="text-xs max-w-xs mt-1">
                      There are no live pizza catering bookings or inquiries on this day.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-foreground-faint block">
                      Scheduled Bookings ({selectedDayBookings.length})
                    </span>

                    {selectedDayBookings.map((booking) => {
                      const isConflicting =
                        booking.status === "PENDING" &&
                        selectedDayBookings.some((b) => b.status === "ACCEPTED");

                      return (
                        <div
                          key={booking.id}
                          className={cn(
                            "bg-surface-raised border border-white/8 rounded-2xl p-5 space-y-4 hover:border-white/12 transition-all relative overflow-hidden group",
                            isConflicting && "border-red-500/20 bg-red-500-[0.02]"
                          )}
                        >
                          {/* Conflict Ribbon */}
                          {isConflicting && (
                            <div className="absolute right-0 top-0 bg-red-500/10 text-red-400 border-l border-b border-red-500/20 text-[9px] font-mono px-2 py-0.5 rounded-bl">
                              CONFLICT
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-foreground font-semibold">
                              {formatBookingRef(booking.id)}
                            </span>
                            <BookingStatusBadge status={booking.status as any} />
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-foreground-faint">Customer</span>
                              <span className="font-semibold text-foreground">
                                {booking.customerName}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-foreground-faint">Event Type</span>
                              <span className="font-medium text-foreground">
                                {EVENT_TYPE_LABELS[booking.eventType] || booking.eventType}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-foreground-faint">Serving Time</span>
                              <span className="font-mono text-foreground flex items-center gap-1.5">
                                <Clock size={12} className="text-accent" />
                                {booking.eventTime}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-foreground-faint">Guests</span>
                              <span className="font-mono text-foreground flex items-center gap-1.5">
                                <Users size={12} className="text-accent" />
                                {booking.guestCount} guests
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-foreground-faint">City</span>
                              <span className="text-foreground flex items-center gap-1.5">
                                <MapPin size={12} className="text-accent" />
                                {CITY_LABELS[booking.city] || booking.city}
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-white/4 flex justify-end">
                            <Link
                              to="/dashboard/bookings/$id"
                              params={{ id: booking.id }}
                              className="px-4 py-2 bg-surface border border-white/8 hover:bg-white/5 text-xs font-semibold rounded-full transition-all active:scale-95 flex items-center gap-1 text-foreground"
                            >
                              <span>Manage Booking</span>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
