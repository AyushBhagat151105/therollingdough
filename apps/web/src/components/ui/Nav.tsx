"use client";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { List, X, Phone, ArrowRight } from "@phosphor-icons/react";
import { Z } from "@/lib/z-index";
import { cn } from "@/lib/utils";


const NAV_LINKS = [
  { label: "Events", href: "#events" },
  { label: "Menu", href: "#menu" },
  { label: "How It Works", href: "#how-it-works" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Lock body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      {/* Floating pill nav */}
      <motion.header
        className="fixed top-0 left-0 right-0 flex justify-center pt-5 px-4"
        style={{ zIndex: Z.nav }}
        initial={reduce ? false : { opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <div
          className={cn(
            "flex items-center gap-6 px-4 py-2.5 rounded-full transition-all duration-300",
            "border border-white/8 backdrop-blur-xl",
            scrolled
              ? "bg-[oklch(0.08_0.005_40/0.92)] shadow-[0_8px_32px_oklch(0_0_0/0.4)]"
              : "bg-[oklch(0.08_0.005_40/0.7)]"
          )}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 text-foreground font-bold text-sm tracking-tight shrink-0">
            <img
              src="/images/logo.jpg"
              alt="The Rolling Dough Logo"
              className="w-8 h-8 rounded-full object-cover border border-white/10 shadow-sm"
              width={32}
              height={32}
            />
            <span>The Rolling Dough</span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-foreground-muted text-sm px-3 py-1.5 rounded-full hover:text-foreground hover:bg-white/5 transition-all duration-150"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="tel:8141908888"
              className="flex items-center gap-1.5 text-foreground-muted text-sm px-3 py-1.5 rounded-full hover:text-foreground hover:bg-white/5 transition-all duration-150"
            >
              <Phone size={14} weight="fill" />
              <span>8141908888</span>
            </a>
            {/* <Link
              to="/book"
              className="group flex items-center gap-2 bg-accent text-background text-sm font-semibold px-4 py-2 rounded-full transition-all duration-200 hover:bg-accent-bright hover:shadow-[0_0_20px_oklch(0.65_0.22_32/0.4)] active:scale-[0.97]"
            >
              Book Event
              <span className="w-5 h-5 rounded-full bg-background/15 flex items-center justify-center group-hover:translate-x-0.5 transition-transform duration-150">
                <ArrowRight size={11} weight="bold" />
              </span>
            </Link> */}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center text-foreground rounded-full hover:bg-white/5 transition-colors relative"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <List size={18} />
          </button>
        </div>
      </motion.header>

      {/* Mobile fullscreen overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 flex flex-col p-6 pt-24"
            style={{ zIndex: Z.modal, backdropFilter: "blur(24px)" }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="absolute inset-0 bg-[oklch(0.08_0.005_40/0.95)]" />

            {/* Close button */}
            <div className="relative flex justify-end mb-12">
              <button
                className="w-10 h-10 flex items-center justify-center text-foreground rounded-full border border-white/10 hover:bg-white/5 transition-colors"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mobile nav links */}
            <nav className="relative flex flex-col gap-2">
              {[...NAV_LINKS, { label: "Book Event", href: "/book" }].map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-4xl font-bold text-foreground py-2 hover:text-accent transition-colors duration-150"
                  initial={reduce ? false : { opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            {/* Mobile phone */}
            <motion.div
              className="relative mt-auto"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <a
                href="tel:8141908888"
                className="flex items-center gap-2 text-foreground-muted hover:text-foreground transition-colors"
              >
                <Phone size={16} weight="fill" className="text-accent" />
                <span className="font-mono text-sm">8141908888</span>
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
