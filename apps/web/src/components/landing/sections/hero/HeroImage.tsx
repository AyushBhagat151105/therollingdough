import { motion, useReducedMotion } from "motion/react";

export function HeroImage() {
  const reduce = useReducedMotion();

  return (
    <>
      <style>
        {`
          @keyframes float {
            0% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-20px);
            }
            100% {
              transform: translateY(0px);
            }
          }
        `}
      </style>
      <motion.div
        className="relative hidden lg:flex items-center justify-center"
        initial={reduce ? false : { opacity: 0, scale: 0.92, x: 40 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.19, 1, 0.22, 1] }}
      >
        {/* Outer shell */}
        <div className="relative rounded-4xl p-2 border border-white/8 bg-white/3 shadow-[0_24px_80px_oklch(0_0_0/0.5)]">
          {/* Inner core */}
          <div className="rounded-[1.5rem] overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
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
    </>
  );
}