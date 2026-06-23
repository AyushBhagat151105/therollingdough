"use client";
import { motion } from "motion/react";
import { Quotes } from "@phosphor-icons/react";

const REVIEWS = [
  {
    quote: "The live fire station was the absolute highlight of our corporate dinner. Pizzas were finished in under 90 seconds, and the crust was pure art.",
    author: "Harshil Patel",
    role: "HR Director",
    company: "Aislogi Solutions",
  },
  {
    quote: "Best catering decision we've ever made. The unlimited Neapolitan pizzas kept 150 guests happy, and the team managed everything beautifully.",
    author: "Nisha Shah",
    role: "Host",
    company: "Private Wedding Reception",
  },
  {
    quote: "Stellar performance. We booked them for a milestone birthday in Anand, and our guests are still talking about the live wood-fired oven.",
    author: "Rajiv Vyas",
    role: "Founder",
    company: "Vyas Associates",
  },
];

export function Testimonials() {
  return (
    <section className="py-24 md:py-32 px-6 bg-[oklch(0.09_0.005_38)] border-y border-white/6 relative overflow-hidden">
      {/* Subtle fire glow background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-[clamp(2rem,4vw,3.5rem)] font-black text-foreground tracking-tight leading-tight">
            Word on the Street
          </h2>
          <p className="text-foreground-muted text-sm mt-3 font-mono uppercase tracking-[0.18em]">
            Trusted by Hosts across Gujarat
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((review, i) => (
            <motion.div
              key={review.author}
              className="rounded-2xl border border-white/8 bg-surface p-8 flex flex-col justify-between"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div>
                <Quotes size={24} weight="fill" className="text-accent/30 mb-6" />
                <p className="text-foreground text-base leading-relaxed mb-6 font-medium italic">
                  "{review.quote}"
                </p>
              </div>
              <div className="border-t border-white/6 pt-4 flex flex-col">
                <span className="text-foreground font-bold text-sm">{review.author}</span>
                <span className="text-foreground-muted text-xs mt-0.5">{review.role}, {review.company}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
