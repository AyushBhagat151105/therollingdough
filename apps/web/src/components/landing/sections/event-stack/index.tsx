"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

const EVENTS = [
  {
    id: "corporate",
    label: "Corporate",
    headline: "Where Business\nMeets Fire",
    description: "Elevate your company event with live-fired Neapolitan pizza. Unforgettable for clients and teams alike.",
    image: "/images/event-corporate.png",
    guests: "50 — 500 guests",
  },
  {
    id: "birthday",
    label: "Birthday",
    headline: "Make Every\nYear Count",
    description: "From intimate 20s to grand 200-person celebrations. Live dough-spinning, fresh toppings, pure joy.",
    image: "/images/event-birthday.png",
    guests: "20 — 200 guests",
  },
  {
    id: "private",
    label: "Private",
    headline: "Your Space,\nOur Kitchen",
    description: "House parties, intimate gatherings, family get-togethers. We turn any venue into a pizzeria.",
    image: "/images/event-private.png",
    guests: "20 — 100 guests",
  },
  {
    id: "wedding",
    label: "Wedding",
    headline: "The Feast\nYour Guests\nWon't Forget",
    description: "A live pizza station at your reception is the statement that gets remembered. Unlimited servings, impeccable setup.",
    image: "/images/event-wedding.png",
    guests: "100 — 1000 guests",
  },
];

export function EventStackSection() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !ref.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        // Pin each card at viewport top
        ScrollTrigger.create({
          trigger: card,
          start: "top top",
          endTrigger: cards[cards.length - 1],
          end: "top top",
          pin: true,
          pinSpacing: false,
        });
        // Scale + fade as next card pushes in
        gsap.to(card, {
          scale: 0.92,
          opacity: 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: cards[i + 1],
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="events" ref={ref} className="relative">
      {/* Section eyebrow */}
      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-foreground-faint mb-6">
        Event Types
      </div>

      {EVENTS.map((ev, i) => (
        <div
          key={ev.id}
          className="stack-card sticky top-0 min-h-dvh overflow-hidden rounded-2xl"
          style={{ zIndex: i + 1 }}
        >
          {/* Full-bleed background image */}
          <img
            src={ev.image}
            alt={ev.headline.replace("\n", " ")}
            className="absolute inset-0 w-full h-full object-cover"
            loading={i === 0 ? "eager" : "lazy"}
          />

          {/* Dark overlay gradient from bottom */}
          <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.05_0_0/0.92)] via-[oklch(0.05_0_0/0.55)] to-transparent" />
          <div className="absolute inset-0 bg-linear-to-r from-[oklch(0.05_0_0/0.4)] to-transparent" />

          {/* Content */}
          <div className="relative h-full min-h-dvh flex flex-col justify-end p-8 md:p-16 max-w-[1400px] mx-auto w-full">
            <div className="max-w-2xl">
              {/* Label */}
              <div className="font-mono text-[11px] text-foreground-faint mb-2">
                {ev.label}
              </div>

              {/* Headline */}
              <h2 className="text-[clamp(2.8rem,6vw,5rem)] font-black leading-[0.92] tracking-tight text-foreground mb-5 whitespace-pre-line">
                {ev.headline}
              </h2>

              {/* Description */}
              <p className="text-foreground-muted text-lg leading-relaxed max-w-[48ch] mb-8">
                {ev.description}
              </p>

              {/* Bottom row */}
              <div className="flex flex-wrap items-center gap-4">
                {/* <Link
                  to="/book"
                  className="group flex items-center gap-2.5 bg-accent text-background font-bold px-6 py-3.5 rounded-full transition-all duration-200 hover:bg-accent-bright hover:shadow-[0_0_28px_oklch(0.65_0.22_32/0.45)] active:scale-[0.97]"
                >
                  Book This Event
                  <span className="w-7 h-7 rounded-full bg-background/15 flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-px transition-transform duration-200">
                    <ArrowRight size={13} weight="bold" />
                  </span>
                </Link> */}
                <span className="text-foreground-faint text-sm font-mono border border-white/10 px-4 py-2 rounded-full">
                  {ev.guests}
                </span>
              </div>
            </div>

            {/* Card index indicator */}
            <div className="absolute top-8 right-8 md:top-16 md:right-16 flex gap-1.5">
              {EVENTS.map((_, j) => (
                <div
                  key={j}
                  className={`h-0.5 rounded-full transition-all duration-500 ${j === i
                      ? "w-6 bg-accent"
                      : j < i
                        ? "w-2 bg-foreground-faint/60"
                        : "w-2 bg-foreground-faint/20"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}