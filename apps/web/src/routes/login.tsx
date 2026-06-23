"use client";
import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { signIn } from "@/lib/auth-client";
import { getUser } from "@/functions/get-user";
import { useState } from "react";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeSlash, ArrowRight } from "@phosphor-icons/react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginInput = z.infer<typeof loginSchema>;

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    const session = await getUser();
    if (session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError(null);

    try {
      const result = await signIn.email({
        email: data.email,
        password: data.password,
      });

      setLoading(false);

      if (result?.error) {
        setError(result.error.message || "Invalid email or password. Please try again.");
        return;
      }

      navigate({ to: "/dashboard" });
    } catch (err: any) {
      setLoading(false);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-dvh flex">
      {/* Left: Editorial panel (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 relative overflow-hidden">
        {/* Background pizza image (generated) */}
        <img
          src="/images/login-bg.png"
          alt="Live pizza station at an event"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background/20 to-background/80" />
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
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Mobile logo */}
          <div className="md:hidden mb-10">
            <span className="text-accent font-mono text-xs uppercase tracking-[0.2em]">
              The Rolling Dough
            </span>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-2 font-sans tracking-tight">Owner Login</h2>
          <p className="text-foreground-muted text-sm mb-8">
            Sign in to manage your bookings
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Error state */}
            {(error || errors.email || errors.password) && (
              <motion.div
                className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                initial={{ x: 0 }}
                animate={{ x: [-8, 8, -6, 6, -4, 4, 0] }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {error || errors.email?.message || errors.password?.message}
              </motion.div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                {...register("email")}
                placeholder="owner@therollingdough.com"
                className="w-full px-4 py-3 bg-surface border border-white/8 rounded-xl
                           text-foreground placeholder:text-foreground-faint
                           focus:border-accent focus:ring-2 focus:ring-accent/15
                           outline-none transition-all duration-150"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  required
                  {...register("password")}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 bg-surface border border-white/8 rounded-xl
                             text-foreground placeholder:text-foreground-faint
                             focus:border-accent focus:ring-2 focus:ring-accent/15
                             outline-none transition-all duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground-faint
                             hover:text-foreground-muted transition-colors cursor-pointer"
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
                         transition-all duration-150 ease-out cursor-pointer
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
              <a href="tel:8141908888" className="text-accent hover:underline font-bold">
                8141908888
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
