import { Link } from "@tanstack/react-router";
import { Phone, Envelope } from "@phosphor-icons/react";

export function Footer() {
  return (
    <footer className="border-t border-white/6 bg-background py-16 px-6 relative z-10">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between gap-10 items-start md:items-center">
        {/* Brand */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2.5 text-foreground font-bold text-base tracking-tight mb-2">
            <img
              src="/images/logo.jpg"
              alt="The Rolling Dough Logo"
              className="w-8 h-8 rounded-full object-cover border border-white/10 shadow-sm"
              width={32}
              height={32}
            />
            <span>The Rolling Dough</span>
          </div>
          <p className="text-foreground-faint text-xs max-w-[28ch] leading-relaxed">
            Live fire Neapolitan pizza catering. Serving corporate, private, and public celebrations across Gujarat.
          </p>
        </div>

        {/* Contact links */}
        <div className="flex flex-col gap-3 font-mono text-xs">
          <a
            href="tel:8141908888"
            className="flex items-center gap-2 text-foreground-muted hover:text-foreground transition-colors"
          >
            <Phone size={14} weight="fill" className="text-accent" />
            <span>+91 81419 08888</span>
          </a>
          <span className="flex items-center gap-2 text-foreground-muted">
            <Envelope size={14} weight="fill" className="text-accent" />
            <span>hello@therollingdough.in</span>
          </span>
        </div>

        {/* Legal & admin */}
        <div className="flex flex-col md:items-end gap-2 text-xs text-foreground-faint">
          <div>
            <span>© {new Date().getFullYear()} The Rolling Dough. All rights reserved.</span>
          </div>
          <div className="flex gap-4 mt-1">
            <Link to="/dashboard" className="hover:text-foreground transition-colors font-mono">
              Owner Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
