"use client";
import { useRef, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "@phosphor-icons/react";

const STAGGER_TEXT = ["LIVE.", "FIRE.", "NEAPOLITAN."];

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
      {/* Ambient mesh gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{
            top: "-150px",
            left: "-100px",
            background: "radial-gradient(circle, oklch(0.65 0.22 32 / 0.12) 0%, transparent 70%)",
            animation: "mesh-drift 14s ease-in-out infinite",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{
            bottom: "-80px",
            right: "10%",
            background: "radial-gradient(circle, oklch(0.65 0.22 32 / 0.08) 0%, transparent 70%)",
            animation: "mesh-drift 18s ease-in-out infinite reverse",
          }}
        />
      </div>

      {/* Main layout — left copy, right image */}
      <div className="relative w-full max-w-[1400px] mx-auto px-6 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">

        {/* Left: Copy */}
        <div className="flex flex-col">
          {/* Staggered headline */}
          <div className="overflow-hidden mb-6">
            {STAGGER_TEXT.map((word, i) => (
              <motion.div
                key={word}
                className={`block font-black leading-[0.9] tracking-[-0.03em] text-foreground will-animate ${
                  word === "NEAPOLITAN."
                    ? "text-[clamp(3rem,6.5vw,5.5rem)]"
                    : "text-[clamp(3.5rem,8vw,7rem)]"
                }`}
                initial={reduce ? false : { y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.7,
                  delay: 0.2 + i * 0.12,
                  ease: [0.19, 1, 0.22, 1],
                }}
              >
                {i === 1 ? (
                  <span className="text-accent">{word}</span>
                ) : (
                  word
                )}
              </motion.div>
            ))}
          </div>

          {/* Sub-text */}
          <motion.p
            className="text-foreground-muted text-lg leading-relaxed max-w-[42ch] mb-8"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65, ease: [0.4, 0, 0.2, 1] }}
          >
            Handcrafted pizza, live-fired at your event. We bring the oven, the chef, and the magic directly to you.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-wrap items-center gap-3 mb-10"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* <Link
              to="/book"
              className="group flex items-center gap-3 bg-accent text-background font-bold text-base px-7 py-4 rounded-full transition-all duration-200 hover:bg-accent-bright hover:shadow-[0_0_32px_oklch(0.65_0.22_32/0.45)] active:scale-[0.97]"
            >
              Book Your Event
              <span className="w-8 h-8 rounded-full bg-background/15 flex items-center justify-center group-hover:translate-x-1 group-hover:-translate-y-px transition-transform duration-200">
                <ArrowRight size={15} weight="bold" />
              </span>
            </Link> */}
            <a
              href="#events"
              className="flex items-center gap-2 text-foreground-muted border border-white/10 px-7 py-4 rounded-full text-base hover:text-foreground hover:border-white/20 hover:bg-white/4 transition-all duration-200 active:scale-[0.97]"
            >
              See Event Types
            </a>
          </motion.div>

          {/* Location strip */}
          <motion.div
            className="flex flex-wrap items-center gap-1.5 text-foreground-faint text-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.0, ease: [0.4, 0, 0.2, 1] }}
          >
            <MapPin size={14} className="text-accent shrink-0" weight="fill" />
            {["Ahmedabad", "Nadiad", "Anand", "Vadodara"].map((city, i, arr) => (
              <span key={city}>
                <span className="hover:text-foreground-muted transition-colors duration-150">{city}</span>
                {i < arr.length - 1 && <span className="mx-1 text-foreground-faint/40">·</span>}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Right: Pizza image — Double-Bezel container */}
        <motion.div
          className="relative hidden lg:flex items-center justify-center"
          initial={reduce ? false : { opacity: 0, scale: 0.92, x: 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.19, 1, 0.22, 1] }}
        >
          {/* Outer shell */}
          <div className="relative rounded-[2rem] p-2 border border-white/8 bg-white/3 shadow-[0_24px_80px_oklch(0_0_0/0.5)]">
            {/* Inner core */}
            <div className="rounded-[calc(2rem-0.5rem)] overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
              <img
                src="/images/hero-pizza.png"
                alt="Live Neapolitan pizza freshly out of a wood-fired oven"
                className="w-full max-w-[480px] h-auto object-cover animate-float"
                style={{ animationDuration: "5s" }}
                width={480}
                height={600}
              />
            </div>
          </div>

          {/* Floating badge — event count */}
          <motion.div
            className="absolute -bottom-4 -left-4 bg-surface border border-white/10 rounded-2xl px-5 py-3 shadow-[0_8px_32px_oklch(0_0_0/0.4)]"
            initial={reduce ? false : { opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 1.1, ease: [0.175, 0.885, 0.32, 1.275] }}
          >
            <div className="text-2xl font-black text-foreground font-mono">500+</div>
            <div className="text-xs text-foreground-muted mt-0.5">Events Catered</div>
          </motion.div>

          {/* Floating phone badge */}
          <motion.a
            href="tel:8141908888"
            className="absolute -top-4 -right-4 bg-accent text-background rounded-2xl px-4 py-2.5 shadow-[0_0_24px_oklch(0.65_0.22_32/0.4)] hover:bg-accent-bright transition-colors duration-150"
            initial={reduce ? false : { opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 1.2, ease: [0.175, 0.885, 0.32, 1.275] }}
          >
            <div className="text-xs font-mono font-bold">8141908888</div>
            <div className="text-[10px] opacity-70 mt-0.5">Call to Book</div>
          </motion.a>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
      >
        <div className="w-px h-12 bg-gradient-to-b from-transparent to-foreground-faint/40" />
      </motion.div>
    </section>
  );
}
