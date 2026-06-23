"use client";
import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import {
  ClipboardText,
  Flame,
  Confetti as ConfettiIcon,
  CheckCircle,
} from "@phosphor-icons/react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    num: "01",
    icon: ClipboardText,
    title: "Tell Us About\nYour Event",
    description: "Fill out the quick booking form — event type, date, guest count, venue. Takes under 3 minutes.",
    detail: "Corporate · Birthday · Private · Wedding",
  },
  {
    num: "02",
    icon: Flame,
    title: "We Confirm &\nCustomise",
    description: "Our team reviews and calls you within 24 hours to finalise the menu, setup details and logistics.",
    detail: "Menu selection · Setup time · Special requests",
  },
  {
    num: "03",
    icon: ConfettiIcon,
    title: "We Arrive,\nYou Celebrate",
    description: "The team arrives 2 hours before your event. Oven setup, dough prep, full station live by showtime.",
    detail: "90-second pizza · Unlimited servings",
  },
  {
    num: "04",
    icon: CheckCircle,
    title: "Guests Never\nForget It",
    description: "Fresh, hot Neapolitan pizza handed directly to your guests all evening. We pack up quietly when done.",
    detail: "Zero mess · Zero stress",
  },
];

export function HowItWorks() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !wrapRef.current || !trackRef.current) return;
    const ctx = gsap.context(() => {
      const distance = trackRef.current!.scrollWidth - window.innerWidth;
      gsap.to(trackRef.current, {
        x: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top top",
          end: () => `+=${distance}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section
      id="how-it-works"
      ref={wrapRef}
      className="relative overflow-hidden"
    >
      <div
        ref={trackRef}
        className="flex h-[100dvh] items-center"
      >
        {/* Intro slide */}
        <div className="min-w-[40vw] md:min-w-[30vw] h-full flex flex-col justify-center px-12 md:px-20 border-r border-white/6 shrink-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-foreground-faint mb-4">
            How It Works
          </div>
          <h2 className="text-[clamp(2.5rem,4vw,4rem)] font-black text-foreground leading-[0.95] tracking-tight">
            Four Steps<br />to Perfection
          </h2>
          <p className="text-foreground-muted text-base leading-relaxed max-w-[32ch] mt-5">
            From enquiry to your last slice — simple, professional, delicious.
          </p>
        </div>

        {/* Step slides */}
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="min-w-[80vw] md:min-w-[40vw] lg:min-w-[35vw] h-full flex flex-col justify-center px-10 md:px-16 border-r border-white/6 shrink-0"
            >
              {/* Outer shell — Double-Bezel card */}
              <div className="rounded-[1.75rem] p-2 border border-white/8 bg-surface-raised/60">
                {/* Inner core */}
                <div className="rounded-[calc(1.75rem-0.5rem)] bg-surface p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)]">
                  {/* Step number + icon */}
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-mono text-[11px] text-foreground-faint uppercase tracking-[0.15em]">
                      Step {step.num}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                      <Icon size={22} weight="fill" className="text-accent" />
                    </div>
                  </div>

                  {/* Headline */}
                  <h3 className="text-[clamp(1.8rem,3vw,2.5rem)] font-black text-foreground tracking-tight leading-[1.0] mb-4 whitespace-pre-line">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-foreground-muted text-base leading-relaxed mb-6">
                    {step.description}
                  </p>

                  {/* Detail tag */}
                  <div className="font-mono text-[11px] text-foreground-faint uppercase tracking-[0.15em] border-t border-white/6 pt-5">
                    {step.detail}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* End CTA slide */}
        <div className="min-w-[50vw] md:min-w-[30vw] h-full flex flex-col justify-center items-center px-16 shrink-0">
          <div className="text-center">
            <p className="font-mono text-[11px] text-foreground-faint uppercase tracking-[0.2em] mb-6">Ready?</p>
            <h3 className="text-4xl font-black text-foreground tracking-tight mb-8">
              Let's Build Your<br />Perfect Event
            </h3>
            <a
              href="/book"
              className="group inline-flex items-center gap-3 bg-accent text-background font-bold px-8 py-5 rounded-full transition-all duration-200 hover:bg-accent-bright hover:shadow-[0_0_32px_oklch(0.65_0.22_32/0.4)] active:scale-[0.97]"
            >
              Start Booking
              <span className="w-9 h-9 rounded-full bg-background/15 flex items-center justify-center group-hover:translate-x-1 group-hover:-translate-y-px transition-transform duration-200">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
