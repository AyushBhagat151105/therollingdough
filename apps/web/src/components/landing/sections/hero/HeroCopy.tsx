import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { MapPin, ArrowRight } from "@phosphor-icons/react";

const STAGGER_TEXT = ["LIVE.", "FIRE.", "NEAPOLITAN."];

export function HeroCopy() {
  const reduce = useReducedMotion();

  return (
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
        <Link
          to="/book"
          className="group flex items-center gap-3 bg-accent text-background font-bold text-base px-7 py-4 rounded-full transition-all duration-200 hover:bg-accent-bright hover:shadow-[0_0_32px_oklch(0.65_0.22_32/0.45)] active:scale-[0.97]"
        >
          Book Your Event
          <span className="w-8 h-8 rounded-full bg-background/15 flex items-center justify-center group-hover:translate-x-1 group-hover:-translate-y-px transition-transform duration-200">
            <ArrowRight size={15} weight="bold" />
          </span>
        </Link>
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
  );
}