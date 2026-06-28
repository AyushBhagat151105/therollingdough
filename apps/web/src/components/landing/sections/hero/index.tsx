import { HeroBackground } from "./HeroBackground";
import { HeroCopy } from "./HeroCopy";
import { HeroImage } from "./HeroImage";
import { HeroScrollHint } from "./HeroScrollHint";

export function Hero() {
  return (
    <section className="relative min-h-dvh flex items-center overflow-hidden">
      {/* Background animations */}
      <HeroBackground />

      {/* Main layout */}
      <div className="relative w-full max-w-[1400px] mx-auto px-6 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
        {/* Left: Copy */}
        <HeroCopy />

        {/* Right: Pizza image */}
        <HeroImage />
      </div>

      {/* Scroll hint */}
      <HeroScrollHint />
    </section>
  );
}