import { motion, useReducedMotion } from "motion/react";

export function HeroScrollHint() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.5, duration: 0.5 }}
    >
      <div className="w-px h-12 bg-linear-to-b from-transparent to-foreground-faint/40" />
    </motion.div>
  );
}