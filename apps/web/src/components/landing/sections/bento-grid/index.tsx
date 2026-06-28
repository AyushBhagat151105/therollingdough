"use client";

import { useEffect, useRef, useState, forwardRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Flame, Phone, ArrowRight } from "@phosphor-icons/react";


// We'll keep the useCountUp generic but adjust later
function useCountUp(target: number, duration = 1800) {
  const [count, setCount] = useState(0);
  const raf = useRef<number | undefined>(undefined);
  const start = useRef<number | undefined>(undefined);
  const triggered = useRef(false);

  const trigger = () => {
    if (triggered.current) return;
    triggered.current = true;
    const step = (ts: number) => {
      if (!start.current) start.current = ts;
      const progress = Math.min((ts - start.current) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * target));
      if (progress < 1) {
        raf.current = requestAnimationFrame(step);
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  return { count, trigger };
}

const BentoCell = forwardRef<
  HTMLDivElement,
  {
    children: React.ReactNode;
    className?: string;
    delay?: number;
    reduce?: boolean | null;
  }
>(({ children, className = "", delay = 0, reduce }, ref) => {
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? undefined : { opacity: 0, y: 32 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
});
BentoCell.displayName = "BentoCell";

export function BentoGrid() {
  const reduce = useReducedMotion();
  const { count: eventCount, trigger: triggerEvents } = useCountUp(500);
  const { count: cityCount, trigger: triggerCities } = useCountUp(4);

  return (
    <section className="py-24 md:py-32 px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-auto">
          {/* Cell 1 — Large: Live Fire Experience (col-span-8) */}
          <BentoCell
            delay={0}
            className="md:col-span-8 relative rounded-2xl overflow-hidden min-h-[420px] group border border-white/6"
            reduce={reduce}
          >
            {/* Outer shell */}
            <div className="absolute inset-0 p-1.5 rounded-2xl border border-white/8 bg-white/2">
              {/* Inner core with image */}
              <div className="relative w-full h-full rounded-xl overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
                <img
                  src="/images/pizza-oven-fire.png"
                  alt="Live wood-fired pizza oven at a catering event"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.06_0.005_40/0.90)] via-[oklch(0.06_0.005_40/0.4)] to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                  <h3 className="text-[clamp(2rem,4vw,3rem)] font-black text-foreground tracking-tight leading-tight mb-3">
                    Live Fire<br />Experience
                  </h3>
                  <p className="text-foreground-muted max-w-[38ch] text-base leading-relaxed">
                    Watch as our chefs hand-stretch the dough and fire each pizza in under 90 seconds at 485°C.
                  </p>
                </div>
              </div>
            </div>
          </BentoCell>

          {/* Cell 2 — Count: Events Catered (col-span-4) */}
          <BentoCell
            delay={0.08}
            className="md:col-span-4 rounded-2xl border border-white/8 bg-surface p-8 md:p-10 flex flex-col justify-between min-h-[200px]"
            reduce={reduce}
          >
            <div
              className="flex items-start justify-between"
              ref={(el) => {
                if (!el) return;
                const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) triggerEvents(); }, { threshold: 0.5 });
                obs.observe(el);
              }}
            >
              <Flame size={28} weight="fill" className="text-accent animate-flame-pulse" />
            </div>
            <div>
              <div className="font-mono text-[clamp(3.5rem,6vw,5rem)] font-black text-foreground leading-none tabular-nums">
                {eventCount}+
              </div>
              <div className="text-foreground-muted text-sm mt-2">Events Catered</div>
              <div className="text-foreground-faint text-xs mt-0.5 font-mono">across Gujarat</div>
            </div>
          </BentoCell>

          {/* Cell 3 — Handcrafted Dough (col-span-5) */}
          <BentoCell
            delay={0.12}
            className="md:col-span-5 relative rounded-2xl overflow-hidden min-h-[320px] group border border-white/6"
            reduce={reduce}
          >
            <div className="absolute inset-0 p-1.5 rounded-2xl border border-white/8 bg-white/2">
              <div className="relative w-full h-full rounded-xl overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
                <img
                  src="/images/pizza-dough.png"
                  alt="Chef stretching Neapolitan pizza dough by hand"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.06_0.005_40/0.88)] via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-7">
                  <h3 className="text-2xl font-bold text-foreground tracking-tight mb-1.5">Handcrafted Dough</h3>
                  <p className="text-foreground-muted text-sm leading-relaxed max-w-[28ch]">
                    72-hour cold-fermented, stretched by hand. Never pressed.
                  </p>
                </div>
              </div>
            </div>
          </BentoCell>

          {/* Cell 4 — Cities (col-span-3) */}
          <BentoCell
            delay={0.16}
            className="md:col-span-3 rounded-2xl border border-white/8 bg-surface p-8 flex flex-col justify-between min-h-[200px]"
            reduce={reduce}
            ref={(el: any) => {
              if (!el) return;
              const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) triggerCities(); }, { threshold: 0.5 });
              obs.observe(el);
            }}
          >
            <div className="font-mono text-[clamp(2.5rem,5vw,4rem)] font-black text-foreground leading-none tabular-nums">
              {cityCount}
            </div>
            <div>
              <div className="text-foreground-muted text-sm">Cities Served</div>
              <div className="mt-3 flex flex-col gap-1">
                {["Ahmedabad", "Nadiad", "Anand", "Vadodara"].map((c) => (
                  <div key={c} className="text-foreground-faint text-xs font-mono">{c}</div>
                ))}
              </div>
            </div>
          </BentoCell>

          {/* Cell 5 — Phone CTA (col-span-4) */}
          <BentoCell
            delay={0.2}
            className="md:col-span-4 rounded-2xl bg-accent p-8 md:p-10 flex flex-col justify-between min-h-[200px] group cursor-pointer"
            reduce={reduce}
          >
            <a href="tel:8141908888" className="flex flex-col h-full justify-between">
              <Phone size={28} weight="fill" className="text-background group-hover:-rotate-12 transition-transform duration-300" />
              <div>
                <div className="font-mono text-[clamp(1.5rem,3vw,2rem)] font-black text-background leading-tight tracking-tight">
                  8141908888
                </div>
                <div className="text-background/70 text-sm mt-2">Call to discuss your event</div>
                <div className="flex items-center gap-1.5 text-background/90 text-sm font-semibold mt-4 group-hover:gap-2.5 transition-all duration-200">
                  Call Now
                  <ArrowRight size={14} weight="bold" className="group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              </div>
            </a>
          </BentoCell>
        </div>
      </div>
    </section>
  );
}