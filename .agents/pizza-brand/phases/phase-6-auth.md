# Phase 6 - Auth & Route Protection

> **Prerequisite:** Phase 0 (design tokens) complete.  
> **Goal:** Secure the owner dashboard using the existing Better Auth setup. Owner logs in with email/password. All `/dashboard/*` routes redirect to `/login` if unauthenticated.

---

## 6.1 Auth Strategy

**Approach:** Single owner account (email/password). No public sign-up. Owner account created manually in DB once.

Better Auth is already installed and configured in this project (`packages/auth`). This phase wires it into the dashboard routes and enhances the login page UI.

---

## 6.2 Existing Auth Package Review

**File:** `packages/auth/src/auth.ts` (assumed structure based on Better Auth skill)

Verify these are already configured:
- `emailAndPassword.enabled: true`
- `database` using Prisma adapter
- `BETTER_AUTH_SECRET` in `.env`
- `BETTER_AUTH_URL` in `.env`

If any are missing, they are added in this phase.

---

## 6.3 Auth Client — `apps/web/src/lib/auth-client.ts`

```ts
import { createAuthClient } from "better-auth/react";
import { env } from "@therollingdough/env";

export const authClient = createAuthClient({
  baseURL: env.BETTER_AUTH_URL,
});

export const {
  signIn,
  signOut,
  signUp,
  useSession,
  getSession,
} = authClient;
```

---

## 6.4 Session Context — `apps/web/src/lib/session.ts`

Helper to get session in server functions and route loaders:

```ts
import { getWebRequest } from "@tanstack/react-start/server";
import { auth } from "@therollingdough/auth";

export async function getServerSession() {
  const request = getWebRequest();
  if (!request) return null;
  
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  
  return session;
}

export async function requireOwnerSession() {
  const session = await getServerSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
```

---

## 6.5 Dashboard Route Guard

In `src/routes/dashboard.tsx` `beforeLoad`:

```ts
export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const session = await getServerSession();
    if (!session) {
      throw redirect({
        to:     "/login",
        search: { redirect: "/dashboard" },
      });
    }
    return { session };
  },
  component: DashboardLayout,
});
```

TanStack Router's `beforeLoad` runs on every navigation — the session check is SSR-safe.

---

## 6.6 Server Function Auth Guards

All owner-only server functions call `requireOwnerSession()`:

```ts
// In src/functions/bookings.ts

export const getBookings = createServerFn({ method: "GET" })
  .validator(/* ... */)
  .handler(async ({ data }) => {
    await requireOwnerSession();  // Throws if not authenticated
    
    // ... rest of handler
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator(/* ... */)
  .handler(async ({ data }) => {
    await requireOwnerSession();
    
    // ... rest of handler
  });
```

Public server function (`createBooking`) does NOT call this — any customer can submit.

---

## 6.7 Login Page — `src/routes/login.tsx`

Complete redesign of the existing placeholder login page. Matches the brand aesthetic.

**Layout:** Split screen — left dark editorial, right form.

```
Desktop (>768px):
┌─────────────────────┬────────────────────────┐
│                     │                        │
│  [Pizza brand logo] │  Owner Login           │
│                     │                        │
│  "Manage your       │  Email                 │
│   catering empire   │  ┌──────────────────┐  │
│   from one place."  │  │ owner@...        │  │
│                     │  └──────────────────┘  │
│  [Background:       │                        │
│   dark editorial    │  Password              │
│   pizza image       │  ┌──────────────────┐  │
│   full bleed]       │  │ ••••••••         │  │
│                     │  └──────────────────┘  │
│                     │                        │
│                     │  [Sign In →]           │
│                     │                        │
│                     │  8141908888            │
│                     │  (forgot password?)    │
└─────────────────────┴────────────────────────┘

Mobile (<768px): Single column, form full-width
```

**Component structure:**

```tsx
// src/routes/login.tsx
import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { signIn, useSession } from "~/lib/auth-client";
import { useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeSlash, ArrowRight } from "@phosphor-icons/react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    // If already logged in, redirect to dashboard
    const session = await getServerSession();
    if (session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate    = useNavigate();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn.email({
      email,
      password,
    });

    setLoading(false);

    if (result.error) {
      setError("Invalid email or password. Please try again.");
      // Error shake animation via motion
      return;
    }

    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-[100dvh] flex">
      {/* Left: Editorial panel (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 relative overflow-hidden">
        {/* Background pizza image (generated) */}
        <img
          src="/images/login-bg.jpg"
          alt="Live pizza station at an event"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/20 to-background/80" />
        <div className="relative z-10 p-12 flex flex-col justify-end">
          <span className="text-accent font-mono text-xs uppercase tracking-[0.2em] mb-4">
            Owner Portal
          </span>
          <h1 className="text-4xl font-bold text-foreground leading-tight mb-4">
            Manage your
            <br />catering empire
            <br />from one place.
          </h1>
          <p className="text-foreground-muted text-sm">
            All your bookings, notifications, and event details in one dashboard.
          </p>
        </div>
      </div>

      {/* Right: Form panel */}
      <div className="flex-1 flex items-center justify-center px-8 py-12 bg-background">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y:  0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Mobile logo */}
          <div className="md:hidden mb-10">
            <span className="text-accent font-mono text-xs uppercase tracking-[0.2em]">
              Pizza Catering
            </span>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-2">Owner Login</h2>
          <p className="text-foreground-muted text-sm mb-8">
            Sign in to manage your bookings
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Error state */}
            {error && (
              <motion.div
                className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                initial={{ x: 0 }}
                animate={{ x: [-8, 8, -6, 6, 0] }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {error}
              </motion.div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm text-foreground-muted">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="owner@example.com"
                className="w-full px-4 py-3 bg-surface border border-border rounded-xl
                           text-foreground placeholder:text-foreground-faint
                           focus:border-accent focus:ring-2 focus:ring-accent/15
                           outline-none transition-all duration-150"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm text-foreground-muted">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 bg-surface border border-border rounded-xl
                             text-foreground placeholder:text-foreground-faint
                             focus:border-accent focus:ring-2 focus:ring-accent/15
                             outline-none transition-all duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground-faint
                             hover:text-foreground-muted transition-colors"
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5
                         bg-accent text-background font-semibold rounded-full
                         transition-all duration-150 ease-out
                         hover:bg-accent-bright hover:shadow-[0_0_24px_oklch(0.65_0.22_32/0.35)]
                         active:scale-[0.98]
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <span className="w-7 h-7 rounded-full bg-background/15 flex items-center justify-center">
                    <ArrowRight size={14} weight="bold" />
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Help */}
          <div className="mt-8 text-center">
            <p className="text-foreground-faint text-sm">
              Trouble signing in? Call{" "}
              <a href="tel:8141908888" className="text-accent hover:underline">
                8141908888
              </a>
            </p>
          </div>

        </motion.div>
      </div>
    </div>
  );
}
```

---

## 6.8 Sign Out

In the `DashboardHeader.tsx`:

```tsx
import { signOut } from "~/lib/auth-client";
import { useNavigate } from "@tanstack/react-router";

function SignOutButton() {
  const navigate = useNavigate();
  
  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  return (
    <button
      onClick={handleSignOut}
      className="text-sm text-foreground-muted hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-surface-raised"
    >
      Sign Out
    </button>
  );
}
```

---

## 6.9 Create First Owner Account

Since there's no public sign-up, the owner account is created via a one-time script:

**File:** `packages/db/src/create-owner.ts`

```ts
import { auth } from "@therollingdough/auth";

async function createOwner() {
  const result = await auth.api.signUpEmail({
    body: {
      email:    "owner@example.com",  // Change this
      password: "SecurePassword123!", // Change this
      name:     "Pizza Owner",
    },
  });

  if (result.error) {
    console.error("Error creating owner:", result.error);
  } else {
    console.log("Owner account created:", result.data?.user?.email);
  }

  process.exit(0);
}

createOwner();
```

Run once: `bun run packages/db/src/create-owner.ts`

> [!IMPORTANT]
> Change the email and password before running. Delete this file after use or add it to `.gitignore`.

---

## 6.10 Session in useSession Hook (Dashboard)

```tsx
// Example usage in DashboardHeader:
import { useSession } from "~/lib/auth-client";

function DashboardHeader() {
  const { data: session, isPending } = useSession();
  
  if (isPending) return <div className="h-16 bg-surface animate-pulse" />;
  
  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-6">
      <span className="text-sm text-foreground-muted">
        Signed in as{" "}
        <span className="text-foreground font-medium">{session?.user?.email}</span>
      </span>
      <SignOutButton />
    </header>
  );
}
```

---

## 6.11 Environment Variables for Auth

Verify these exist in `apps/web/.env`:

```env
BETTER_AUTH_SECRET=<at least 32 random characters>
BETTER_AUTH_URL=http://localhost:3000
```

Generate secret: `openssl rand -base64 32`

---

## 6.12 Complete File List

| Action | File |
|--------|------|
| MODIFY | `apps/web/src/routes/login.tsx` (full redesign) |
| MODIFY | `apps/web/src/routes/dashboard.tsx` (add beforeLoad guard) |
| NEW | `apps/web/src/lib/auth-client.ts` |
| NEW | `apps/web/src/lib/session.ts` |
| NEW | `packages/db/src/create-owner.ts` (run-once script) |
| MODIFY | `apps/web/src/functions/bookings.ts` (add requireOwnerSession) |
| MODIFY | `apps/web/.env` (verify BETTER_AUTH_SECRET, BETTER_AUTH_URL) |

---

## 6.13 Verification Checklist

- [ ] `http://localhost:3000/login` renders the branded login page
- [ ] Login with wrong credentials shows inline error + shake animation
- [ ] Login with correct credentials redirects to `/dashboard`
- [ ] Directly visiting `/dashboard` without session redirects to `/login`
- [ ] After redirect to login, on successful login → redirects to `/dashboard` (not home)
- [ ] Sign Out button clears session, redirects to `/login`
- [ ] Owner account created via `create-owner.ts` script
- [ ] `BETTER_AUTH_SECRET` is set and at least 32 chars
- [ ] Server functions return 401 error if called without session
- [ ] Mobile login: single column, full-width form
- [ ] Password show/hide toggle works
- [ ] Loading spinner shows on submit, disabled during request
- [ ] No em-dashes in any copy on the login page
- [ ] Login page editorial image loads correctly

---

## 6.14 Security Notes

- Passwords are hashed by Better Auth (bcrypt) — never stored in plain text
- Session token in secure, httpOnly cookie — managed by Better Auth
- CSRF protection enabled by default in Better Auth
- No API routes expose owner data without session check
- `create-owner.ts` script should be deleted or gitignored after first use

---

**Previous:** [Phase 5 - Notifications](phase-5-notifications.md)  
**Back to:** [Phase Index](../README.md)

---

## Summary: Full Phase Order

| Order | Phase | Key output |
|-------|-------|-----------|
| 0 | Design System | `index.css` with brand tokens, fonts, motion |
| 1 | Database | `bookings.prisma` schema, Zod schemas, DB push |
| 2 | Landing Page | Full public page with GSAP animations |
| 3 | Booking Flow | 4-step form → DB → owner notification |
| 4 | Dashboard | Booking management UI + accept/reject |
| 5 | Notifications | Email templates (Resend) + WhatsApp links |
| 6 | Auth | Login page, session guard, owner account setup |
