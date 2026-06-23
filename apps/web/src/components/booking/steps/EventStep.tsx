import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBookingStore } from "@/stores/booking-store";
import { eventDetailsSchema, type Package, type EventType, type EventDetailsInput } from "@/lib/schemas/booking";
import { EVENT_TYPE_OPTIONS, CITY_OPTIONS, PACKAGE_DETAILS, TIME_OPTIONS } from "@/lib/booking-labels";
import { CaretRight, CaretLeft, Users, Calendar, Clock, MapPin } from "@phosphor-icons/react";
import { usePublicBookings } from "@/lib/queries/bookings";
import { cn } from "@/lib/utils";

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

export function EventStep() {
  const { formData, updateFormData, nextStep } = useBookingStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventDetailsInput>({
    resolver: zodResolver(eventDetailsSchema),
    defaultValues: {
      eventType: formData.eventType || "PRIVATE_EVENT",
      eventDate: formData.eventDate || "",
      eventTime: formData.eventTime || "19:00",
      guestCount: formData.guestCount || 50,
      city: formData.city || "AHMEDABAD",
      package: formData.package || "PREMIUM",
    },
  });

  const eventType = watch("eventType");
  const guestCount = watch("guestCount");
  const selectedPackage = watch("package");
  const selectedDate = watch("eventDate");

  // Local calendar month/year state
  const initialDate = formData.eventDate ? new Date(formData.eventDate) : new Date();
  const [currentYear, setCurrentYear] = useState(
    isNaN(initialDate.getTime()) ? new Date().getFullYear() : initialDate.getFullYear()
  );
  const [currentMonth, setCurrentMonth] = useState(
    isNaN(initialDate.getTime()) ? new Date().getMonth() : initialDate.getMonth()
  );

  // Range of dates to query
  const startDayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
  const endDayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const { data: publicBookings = [], isLoading: isCalendarLoading } = usePublicBookings(startDayStr, endDayStr);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Trailing previous month days
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const dayCells = [];

  const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    dayCells.push({
      dayNumber: prevMonthLastDay - i,
      isCurrentMonth: false,
      dateString: "",
    });
  }

  for (let d = 1; d <= lastDay; d++) {
    const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    dayCells.push({
      dayNumber: d,
      isCurrentMonth: true,
      dateString,
    });
  }

  const getDayStatus = (dateStr: string) => {
    if (!dateStr) return { isBooked: false, inquiriesCount: 0, isPast: true };

    const cellDate = new Date(`${dateStr}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isPast = cellDate < today;

    const dayBookings = publicBookings.filter((b) => {
      const d = new Date(b.eventDate);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}` === dateStr;
    });

    const isBooked = dayBookings.some((b) => b.status === "ACCEPTED");
    const inquiriesCount = dayBookings.filter((b) => b.status === "PENDING").length;

    return { isBooked, inquiriesCount, isPast };
  };

  // Check if current selectedDate is booked
  const selectedDayStatus = getDayStatus(selectedDate);
  const isDateBooked = selectedDayStatus.isBooked;

  const onSubmit = (data: EventDetailsInput) => {
    if (isDateBooked) return;
    updateFormData(data);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-1 tracking-tight">Event Details</h2>
        <p className="text-foreground-muted text-sm">Tell us about your upcoming pizza party</p>
      </div>

      <div className="space-y-6">
        {/* Event Type Grid */}
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
            Event Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {EVENT_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setValue("eventType", opt.value as EventType, { shouldValidate: true })}
                className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-150 cursor-pointer
                  ${eventType === opt.value
                    ? "bg-accent/5 border-accent text-foreground shadow-[0_0_12px_oklch(0.65_0.22_32/0.1)]"
                    : "bg-surface border-white/5 text-foreground-muted hover:border-white/10 hover:text-foreground"
                  }`}
              >
                <span className="font-semibold text-sm">{opt.label}</span>
                <span className="text-[10px] text-foreground-faint mt-1 line-clamp-1">{opt.description}</span>
              </button>
            ))}
          </div>
          {errors.eventType && <p className="text-red-400 text-xs mt-1">{errors.eventType.message}</p>}
        </div>

        {/* Interactive Scheduling Calendar */}
        <div className="space-y-3">
          <label className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Calendar size={14} className="text-accent" />
            Select Event Date
          </label>
          
          <div className="bg-surface/50 border border-white/8 rounded-2xl p-4 md:p-6 space-y-4">
            {/* Calendar Controls */}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-foreground">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="w-8 h-8 flex items-center justify-center border border-white/8 hover:bg-white/5 rounded-lg text-foreground cursor-pointer transition-all"
                >
                  <CaretLeft size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="w-8 h-8 flex items-center justify-center border border-white/8 hover:bg-white/5 rounded-lg text-foreground cursor-pointer transition-all"
                >
                  <CaretRight size={14} weight="bold" />
                </button>
              </div>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 text-center">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-[10px] font-mono uppercase tracking-wider text-foreground-faint font-semibold py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            {isCalendarLoading ? (
              <div className="h-48 flex flex-col items-center justify-center text-foreground-muted gap-2 bg-background/5 rounded-xl">
                <span className="w-6 h-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
                <span className="text-[10px] font-mono">Checking slots...</span>
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1.5">
                {dayCells.map((cell, idx) => {
                  const { isBooked, inquiriesCount, isPast } = getDayStatus(cell.dateString);
                  const isSelected = cell.isCurrentMonth && selectedDate === cell.dateString;
                  const isDisabled = !cell.isCurrentMonth || isPast || isBooked;

                  return (
                    <button
                      key={`${cell.dayNumber}-${cell.isCurrentMonth}-${idx}`}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => {
                        if (cell.isCurrentMonth && !isPast && !isBooked) {
                          setValue("eventDate", cell.dateString, { shouldValidate: true });
                        }
                      }}
                      className={cn(
                        "h-12 md:h-14 rounded-xl flex flex-col items-center justify-between p-1.5 border transition-all relative overflow-hidden select-none",
                        !cell.isCurrentMonth
                          ? "bg-transparent border-transparent opacity-0 pointer-events-none"
                          : isSelected
                            ? "bg-accent text-background border-accent font-bold"
                            : isBooked
                              ? "bg-red-500/5 border-red-500/10 text-red-500/30 cursor-not-allowed line-through"
                              : isPast
                                ? "bg-transparent border-transparent text-foreground-faint cursor-not-allowed opacity-30"
                                : "bg-surface border-white/5 text-foreground hover:border-white/12 hover:bg-white/2 cursor-pointer",
                      )}
                    >
                      <span className="text-xs font-semibold font-mono">{cell.dayNumber}</span>
                      
                      {/* Sub-label info */}
                      {cell.isCurrentMonth && !isPast && (
                        <div className="text-[8px] font-mono scale-90 leading-none">
                          {isBooked ? (
                            <span className="text-red-500 font-medium">Booked</span>
                          ) : inquiriesCount > 0 ? (
                            <span className={cn(
                              "font-bold",
                              isSelected ? "text-background" : "text-amber-400"
                            )}>
                              {inquiriesCount} {inquiriesCount === 1 ? "Inq" : "Inqs"}
                            </span>
                          ) : (
                            <span className="opacity-0">—</span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {errors.eventDate && <p className="text-red-400 text-xs mt-1">{errors.eventDate.message}</p>}
        </div>

        {/* Time and Guest Count Group */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Event Time */}
          <div className="space-y-1.5">
            <label htmlFor="eventTime" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
              <Clock size={14} className="text-accent" />
              Serving Time
            </label>
            <select
              id="eventTime"
              {...register("eventTime")}
              className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground
                         focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150 cursor-pointer"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-surface text-foreground">
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.eventTime && <p className="text-red-400 text-xs mt-1">{errors.eventTime.message}</p>}
          </div>

          {/* Guest Count */}
          <div className="space-y-1.5">
            <label htmlFor="guestCount" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
              <Users size={14} className="text-accent" />
              Guests ({guestCount})
            </label>
            <div className="relative">
              <input
                id="guestCount"
                type="number"
                min="20"
                max="2000"
                {...register("guestCount", { valueAsNumber: true })}
                className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground
                           focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
              />
            </div>
            {errors.guestCount && <p className="text-red-400 text-xs mt-1">{errors.guestCount.message}</p>}
          </div>
        </div>

        {/* City and Package Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* City Selection */}
          <div className="md:col-span-1 space-y-1.5">
            <label htmlFor="city" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
              <MapPin size={14} className="text-accent" />
              Event City
            </label>
            <select
              id="city"
              {...register("city")}
              className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl text-foreground
                         focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150 cursor-pointer"
            >
              {CITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.city && <p className="text-red-400 text-xs mt-1">{errors.city.message}</p>}
          </div>

          {/* Package Selection */}
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-mono uppercase tracking-wider text-foreground-muted">
              Choose Package
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(Object.keys(PACKAGE_DETAILS) as Array<keyof typeof PACKAGE_DETAILS>).map((key) => {
                const pkg = PACKAGE_DETAILS[key];
                const isDisabled = guestCount < pkg.minGuests;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setValue("package", key as Package, { shouldValidate: true })}
                    className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-150
                      ${selectedPackage === key && !isDisabled
                        ? "bg-accent/5 border-accent text-foreground shadow-[0_0_12px_oklch(0.65_0.22_32/0.1)] cursor-pointer"
                        : isDisabled
                          ? "bg-surface/40 border-white/5 opacity-40 cursor-not-allowed"
                          : "bg-surface border-white/5 text-foreground-muted hover:border-white/10 hover:text-foreground cursor-pointer"
                      }`}
                  >
                    <span className="font-semibold text-sm">{pkg.name}</span>
                    <span className="text-[10px] text-foreground-faint mt-1 line-clamp-2">{pkg.tagline}</span>
                    <span className="text-[9px] font-mono mt-3 text-accent uppercase">
                      Min {pkg.minGuests} guests
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.package && <p className="text-red-400 text-xs mt-1">{errors.package.message}</p>}
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-6 border-t border-white/8 flex justify-end">
        <button
          type="submit"
          disabled={!selectedDate || !!isDateBooked}
          className={`flex items-center gap-2 px-6 py-3 bg-accent text-background font-semibold rounded-full
                     transition-all duration-150 ease-out hover:bg-accent-bright active:scale-[0.98]
                     ${(!selectedDate || isDateBooked) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          Next Details
          <CaretRight size={16} weight="bold" />
        </button>
      </div>
    </form>
  );
}
