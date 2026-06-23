import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBookings,
  getBooking,
  getBookingStats,
  updateBookingStatus,
  getUnavailableDates,
  getConflictingBookings,
  getCalendarBookings,
  getPublicBookings,
} from "@/functions/bookings";
import { toast } from "sonner";

export const bookingKeys = {
  all: () => ["bookings"] as const,
  lists: () => [...bookingKeys.all(), "list"] as const,
  list: (filters: any) => [...bookingKeys.lists(), filters] as const,
  detail: (id: string) => [...bookingKeys.all(), id] as const,
  stats: () => [...bookingKeys.all(), "stats"] as const,
  unavailableDates: () => [...bookingKeys.all(), "unavailable-dates"] as const,
  conflicts: (date: string, excludeId?: string) => [...bookingKeys.all(), "conflicts", date, excludeId] as const,
  calendar: (start: string, end: string) => [...bookingKeys.all(), "calendar", start, end] as const,
  public: (start: string, end: string) => [...bookingKeys.all(), "public", start, end] as const,
};

export function useBookings(filters: {
  status?: "ALL" | "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
  city?: "ALL" | "AHMEDABAD" | "NADIAD" | "ANAND" | "VADODARA";
  page?: number;
  limit?: number;
}) {
  const normalizedFilters = {
    status: filters.status || "ALL",
    city: filters.city || "ALL",
    page: filters.page || 1,
    limit: filters.limit || 20,
  };

  return useQuery({
    queryKey: bookingKeys.list(normalizedFilters),
    queryFn: () => getBookings({ data: normalizedFilters }),
    staleTime: 30_000, // 30s
    gcTime: 5 * 60 * 1000, // 5m
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => getBooking({ data: { id } }),
    enabled: !!id,
  });
}

export function useBookingStats() {
  return useQuery({
    queryKey: bookingKeys.stats(),
    queryFn: () => getBookingStats(),
    refetchInterval: 60_000, // Auto-refresh every 60s
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      bookingId: string;
      status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
      ownerNote?: string;
    }) => updateBookingStatus({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all() });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update status. Please try again.");
    },
  });
}

export function useUnavailableDates() {
  return useQuery({
    queryKey: bookingKeys.unavailableDates(),
    queryFn: () => getUnavailableDates(),
    staleTime: 60_000,
  });
}

export function useConflictingBookings(date: string, excludeBookingId?: string) {
  return useQuery({
    queryKey: bookingKeys.conflicts(date, excludeBookingId),
    queryFn: () => getConflictingBookings({ data: { date, excludeBookingId } }),
    enabled: !!date,
    staleTime: 10_000,
  });
}

export function useCalendarBookings(start: string, end: string) {
  return useQuery({
    queryKey: bookingKeys.calendar(start, end),
    queryFn: () => getCalendarBookings({ data: { start, end } }),
    enabled: !!start && !!end,
    staleTime: 30_000,
  });
}

export function usePublicBookings(start: string, end: string) {
  return useQuery({
    queryKey: bookingKeys.public(start, end),
    queryFn: () => getPublicBookings({ data: { start, end } }),
    enabled: !!start && !!end,
    staleTime: 30_000,
  });
}
