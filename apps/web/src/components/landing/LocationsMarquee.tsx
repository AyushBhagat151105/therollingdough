const MARQUEE_ITEMS = [
  "AHMEDABAD",
  "NADIAD",
  "ANAND",
  "VADODARA",
  "LIVE PIZZA CATERING",
  "AHMEDABAD",
  "NADIAD",
  "ANAND",
  "VADODARA",
  "LIVE PIZZA CATERING",
];

export function LocationsMarquee() {
  return (
    <section
      id="menu"
      className="py-10 border-y border-white/6 overflow-hidden relative"
      style={{ background: "oklch(0.11 0.006 38)" }}
    >
      {/* Fade edges */}
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[oklch(0.11_0.006_38)] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[oklch(0.11_0.006_38)] to-transparent z-10 pointer-events-none" />

      {/* Marquee track — duplicated for seamless loop */}
      <div
        className="flex whitespace-nowrap gap-0 animate-marquee-left"
        style={{ animationDuration: "22s" }}
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span key={i} className="flex items-center">
            <span
              className={`font-mono text-xs uppercase tracking-[0.22em] px-5 ${
                item === "LIVE PIZZA CATERING"
                  ? "text-accent font-bold"
                  : "text-foreground-faint"
              }`}
            >
              {item}
            </span>
            <span className="text-accent/30 text-xs">•</span>
          </span>
        ))}
      </div>
    </section>
  );
}
