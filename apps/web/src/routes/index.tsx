import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "../components/ui/Nav";
import { Hero } from "../components/landing/sections/hero";
import { LocationsMarquee } from "../components/landing/sections/locations-marquee";
import { EventStackSection } from "../components/landing/sections/event-stack";
import { BentoGrid } from "../components/landing/sections/bento-grid";
import { HowItWorks } from "../components/landing/sections/how-it-works";
import { Testimonials } from "../components/landing/sections/testimonials";
import { Footer } from "../components/landing/sections/footer";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
  return (
    <div className="relative overflow-x-hidden w-full min-h-screen bg-background text-foreground">
      {/* Premium film grain background overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9Ii4xNSIvPgo8L3N2Zz4=')]"
        style={{ zIndex: 70 }}
        aria-hidden
      />

      {/* Floating navigation */}
      <Nav />

      {/* Hero section */}
      <Hero />

      {/* Ticker marquee */}
      <LocationsMarquee />

      {/* GSAP Sticky-Stack event types */}
      <EventStackSection />

      {/* Asymmetrical Bento Grid */}
      <BentoGrid />

      {/* GSAP Horizontal-Pan How It Works */}
      <HowItWorks />

      {/* Customer reviews */}
      <Testimonials />

      {/* Footer */}
      <Footer />
    </div>
  );
}
