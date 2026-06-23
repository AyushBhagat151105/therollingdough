# Phase 4 - Owner Dashboard

> **Prerequisite:** Phase 1 (database), Phase 3 (server functions) complete. Phase 6 (auth) must be done in parallel or before for protected routes.  
> **Goal:** A full-featured owner dashboard to view, filter, and act on bookings.

---

## 4.1 Route Structure

```
/dashboard              → Overview stats + recent bookings
/dashboard/bookings     → Full bookings list with filters
/dashboard/bookings/$id → Single booking detail + actions
```

All routes are protected — redirect to `/login` if no active session.

---

## 4.2 Dashboard Layout — `src/routes/dashboard.tsx`

This is the **layout route** that wraps all `/dashboard/*` children.

```tsx
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getSession } from "~/lib/auth-client";
import { DashboardSidebar } from "~/components/dashboard/DashboardSidebar";
import { DashboardHeader }  from "~/components/dashboard/DashboardHeader";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async ({ context }) => {
    const session = await getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <div className="min-h-[100dvh] bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col">
        <DashboardHeader />
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

---

## 4.3 Sidebar — `src/components/dashboard/DashboardSidebar.tsx`

**Visual:**
```
┌──────────────────┐
│ 🍕 Brand Logo    │
│                  │
│ ── Navigation ─  │
│ ◉ Overview       │
│ ○ Bookings       │
│                  │
│ ── Quick Stats ─ │
│ 12 Pending       │
│                  │
│ ── Bottom ──── ─ │
│ Owner Name       │
│ Sign Out         │
└──────────────────┘
```

**Styling:**
- Width: `w-64` on desktop, hidden on mobile (hamburger in header opens it)
- Background: `bg-surface` (slightly lighter than page background)
- Border right: `border-r border-border`
- Active link: accent left border + accent text
- Hover: `bg-surface-raised` transition 150ms

**Links:**
```
Overview        → /dashboard
All Bookings    → /dashboard/bookings
Pending         → /dashboard/bookings?status=PENDING (live count badge)
```

---

## 4.4 Dashboard Header — `src/components/dashboard/DashboardHeader.tsx`

```
┌────────────────────────────────────────────────────┐
│ [☰ Menu]    Pizza Catering Dashboard    [Sign Out] │
└────────────────────────────────────────────────────┘
```

- Mobile hamburger to toggle sidebar
- Sign out via Better Auth `signOut()`

---

## 4.5 Overview Page — `src/routes/dashboard/index.tsx`

### Stats Grid

**4 stat cards — asymmetric bento style (not 4 equal cards):**

```
┌──────────────┬──────────────┬──────────────────────┐
│ Total        │ Pending      │ Accepted              │
│ Bookings     │ Review       │ Confirmed             │
│ 47           │ 12           │ 31                    │
│              │ ⚠ Action req │ ✓                     │
├──────────────┴──────────────┼──────────────────────┤
│ Today's Requests            │ Rejected              │
│ 3 new                       │ 4                     │
└─────────────────────────────┴──────────────────────┘
```

**Card anatomy:**
```tsx
// Stat card component
interface StatCardProps {
  label:    string;
  value:    number;
  icon:     ReactNode;
  variant?: "default" | "warning" | "success" | "destructive";
  note?:    string;
}
```

Stat card visual:
- Background: `bg-surface`
- Border: `border border-border`
- Rounded: `rounded-xl` (--radius-lg)
- Value: Geist Mono, large (`text-5xl font-bold`)
- Label: small, muted color
- Icon: Phosphor, top-right corner, 24px
- Variant colors: warning=amber, success=green, destructive=red

**Animation:** Count-up animation when stats load (using motion value, not useState).

### Recent Bookings Table (last 5)

Below stats, a condensed table of the 5 most recent bookings with a "View All" link.

---

## 4.6 Bookings List — `src/routes/dashboard/bookings/index.tsx`

### Filter Bar

```
┌──────────────────────────────────────────────────────────┐
│ [All Status ▼]  [All Cities ▼]  [From Date]  [To Date]  │
│                                   [Clear Filters]        │
└──────────────────────────────────────────────────────────┘
```

Filter state in URL search params (TanStack Router):
```ts
// URL: /dashboard/bookings?status=PENDING&city=AHMEDABAD
const bookingsRoute = createFileRoute("/dashboard/bookings")({
  validateSearch: z.object({
    status: BookingStatusEnum.catch("ALL"),
    city:   CityEnum.catch("ALL"),
    page:   z.number().catch(1),
  }),
});
```

### Bookings Table

```
┌────────┬───────────────┬──────────┬───────────┬──────────┬───────────┬─────────┐
│ Status │ Customer      │ Event    │ Date       │ Guests   │ City       │ Actions │
├────────┼───────────────┼──────────┼───────────┼──────────┼───────────┼─────────┤
│ 🟡 Pend│ Rahul Mehta   │ Corporate│ 15 Jul '26│ 150      │ Ahmedabad  │ [View]  │
│ 🟢 Conf│ Priya Shah    │ Birthday │ 20 Jul '26│ 60       │ Nadiad     │ [View]  │
│ 🔴 Rej │ Karan Joshi   │ Private  │ 25 Jul '26│ 80       │ Anand      │ [View]  │
└────────┴───────────────┴──────────┴───────────┴──────────┴───────────┴─────────┘
```

**Status badge colors:**
- PENDING:   `bg-amber-500/15 text-amber-400 border-amber-500/30`
- ACCEPTED:  `bg-green-500/15 text-green-400 border-green-500/30`
- REJECTED:  `bg-red-500/15 text-red-400 border-red-500/30`
- CANCELLED: `bg-zinc-500/15 text-zinc-400 border-zinc-500/30`

**Pagination:** `← Previous  Page 1 of 3  Next →`

**Loading state:** Skeleton rows matching table structure (not generic spinner).

**Empty state:**
```
[CalendarX icon — Phosphor]
No bookings found
Try adjusting your filters
```

---

## 4.7 Booking Detail — `src/routes/dashboard/bookings/$id.tsx`

Full detail view of a single booking.

### Layout

```
┌─────────────────────────────────────────────────────┐
│ ← Back to Bookings          Status Badge (large)    │
│                                                     │
│ ─── Customer Info ─────────────────────────────────┤
│ Name:  Rahul Mehta                                  │
│ Email: rahul.mehta@example.com    [✉ Send Email]    │
│ Phone: 98765 43210                [📞 Call]         │
│                                                     │
│ ─── Event Details ─────────────────────────────────┤
│ Type:     Corporate Event                           │
│ Date:     15 July 2026, 6:00 PM                     │
│ Guests:   150 people                                │
│ City:     Ahmedabad                                 │
│ Package:  Premium Fire                              │
│                                                     │
│ ─── Venue ─────────────────────────────────────────┤
│ Prahaladnagar Corporate Park, SG Highway, Ahmedabad │
│                                                     │
│ ─── Special Requests ──────────────────────────────┤
│ "No pork products please. Set up by 5:30 PM."       │
│                                                     │
│ ─── Received ──────────────────────────────────────┤
│ Submitted: 23 Jun 2026, 9:45 PM                     │
└─────────────────────────────────────────────────────┘
```

### Action Panel (PENDING bookings only)

```
┌─────────────────────────────────────────────────────┐
│ Owner Note (optional)                               │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Internal note for your records...               │ │
│ └─────────────────────────────────────────────────┘ │
│                                                     │
│        [✓ Accept Booking]  [✗ Decline]             │
└─────────────────────────────────────────────────────┘
```

**Accept flow:**
1. Owner clicks "Accept Booking"
2. Confirmation dialog: "Accept this booking? This will send a confirmation email to Rahul Mehta."
3. On confirm: calls `updateBookingStatus({ bookingId, status: "ACCEPTED" })`
4. Loading state on button (spinner)
5. Success: status badge updates to ACCEPTED, action panel disappears, success toast
6. System sends confirmation email to customer (Phase 5)
7. System sends WhatsApp message (Phase 5)

**Reject flow:**
1. Owner clicks "Decline"
2. Dialog: textarea for rejection reason (optional), confirm button
3. On confirm: calls `updateBookingStatus({ bookingId, status: "REJECTED", ownerNote })`
4. System sends rejection email to customer

**Accepted bookings show:**
- Confirmed timestamp
- "Email sent to customer" status
- WhatsApp sent status (if applicable)

---

## 4.8 Confirmation Dialog Component — `src/components/dashboard/ConfirmActionDialog.tsx`

```tsx
interface ConfirmActionDialogProps {
  open:        boolean;
  onClose:     () => void;
  onConfirm:   () => void;
  title:       string;
  description: string;
  confirmText: string;
  variant:     "success" | "destructive";
  isLoading:   boolean;
}
```

Uses `@base-ui/react` Dialog (already in project).

---

## 4.9 TanStack Query Integration

All dashboard data fetches use `@tanstack/react-query` (already in project).

```ts
// src/lib/queries/bookings.ts

export const bookingKeys = {
  all:    () => ["bookings"] as const,
  lists:  () => [...bookingKeys.all(), "list"] as const,
  list:   (filters) => [...bookingKeys.lists(), filters] as const,
  detail: (id: string) => [...bookingKeys.all(), id] as const,
  stats:  () => [...bookingKeys.all(), "stats"] as const,
};

export function useBookings(filters) {
  return useQuery({
    queryKey:    bookingKeys.list(filters),
    queryFn:     () => getBookings(filters),
    staleTime:   30_000,  // 30s before refetch
    gcTime:      5 * 60 * 1000,
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn:  () => getBooking({ id }),
    enabled:  !!id,
  });
}

export function useBookingStats() {
  return useQuery({
    queryKey:     bookingKeys.stats(),
    queryFn:      getBookingStats,
    refetchInterval: 60_000,  // Auto-refresh every 60s
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn:  updateBookingStatus,
    onSuccess:   (_, vars) => {
      // Invalidate affected queries
      queryClient.invalidateQueries({ queryKey: bookingKeys.all() });
    },
    onError: (err) => {
      toast.error("Failed to update status. Please try again.");
    },
  });
}
```

---

## 4.10 Dashboard Design Language

The dashboard uses the **same dark theme** as the landing page but with higher density.

**Visual_Density for dashboard: 6** (daily app range)
- Section padding: `py-6` to `py-8` (not `py-24` like landing)
- Table rows: compact, `py-3 px-4`
- Cards: minimal, border-based separation

**No motion** inside tables/rows (data is the product here, motion would be distracting).

Motion allowed:
- Page enter fade-up (`translate-y-4 opacity-0` → 0, 1 over 300ms)
- Stat card count-up on load
- Status badge transitions
- Sidebar link hover transitions

---

## 4.11 Mobile Dashboard

At `< 768px`:
- Sidebar hidden (hamburger in header opens it as overlay)
- Stats grid: `grid-cols-2` (2x2)
- Table: horizontal scroll (not collapsed — data too important)
- Action buttons: full-width stacked

---

## 4.12 Complete File List

| Action | File |
|--------|------|
| MODIFY | `apps/web/src/routes/dashboard.tsx` |
| NEW | `apps/web/src/routes/dashboard/index.tsx` |
| NEW | `apps/web/src/routes/dashboard/bookings/index.tsx` |
| NEW | `apps/web/src/routes/dashboard/bookings/$id.tsx` |
| NEW | `apps/web/src/components/dashboard/DashboardSidebar.tsx` |
| NEW | `apps/web/src/components/dashboard/DashboardHeader.tsx` |
| NEW | `apps/web/src/components/dashboard/StatsGrid.tsx` |
| NEW | `apps/web/src/components/dashboard/StatsCard.tsx` |
| NEW | `apps/web/src/components/dashboard/BookingsTable.tsx` |
| NEW | `apps/web/src/components/dashboard/BookingStatusBadge.tsx` |
| NEW | `apps/web/src/components/dashboard/BookingDetail.tsx` |
| NEW | `apps/web/src/components/dashboard/ActionPanel.tsx` |
| NEW | `apps/web/src/components/dashboard/ConfirmActionDialog.tsx` |
| NEW | `apps/web/src/lib/queries/bookings.ts` |

---

## 4.13 Verification Checklist

- [ ] `/dashboard` redirects to `/login` if not authenticated
- [ ] Stats cards show correct counts from DB
- [ ] Stats auto-refresh every 60 seconds
- [ ] Count-up animation runs on page load
- [ ] Bookings table shows all DB records with correct pagination
- [ ] Status filter works (URL search param updates, table refetches)
- [ ] City filter works
- [ ] Clicking booking row navigates to `/dashboard/bookings/$id`
- [ ] Booking detail shows all fields correctly
- [ ] Accept button: confirmation dialog appears, on confirm status updates to ACCEPTED
- [ ] Reject button: dialog with note field, on confirm status updates to REJECTED
- [ ] After accept: customer email fires (Phase 5)
- [ ] Action panel hides after status change (PENDING → ACCEPTED/REJECTED)
- [ ] Skeleton loaders show during data fetch
- [ ] Empty state shows with icon when no bookings match filter
- [ ] Mobile: sidebar closes on link click
- [ ] TanStack Query cache invalidates after status update

---

**Previous:** [Phase 3 - Booking Flow](phase-3-booking-flow.md)  
**Next:** [Phase 5 - Notifications](phase-5-notifications.md)
