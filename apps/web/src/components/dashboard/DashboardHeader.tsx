import { List } from "@phosphor-icons/react";
import { useLocation } from "@tanstack/react-router";

interface DashboardHeaderProps {
  onMenuClick: () => void;
  userName?: string;
}

export function DashboardHeader({ onMenuClick, userName }: DashboardHeaderProps) {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard/bookings/")) return "Booking Details";
    if (path.startsWith("/dashboard/bookings")) return "Bookings Management";
    if (path.startsWith("/dashboard/calendar")) return "Catering Schedule";
    if (path.startsWith("/dashboard/settings")) return "Account Settings";
    return "Catering Overview";
  };

  return (
    <header className="h-20 border-b border-white/8 px-6 lg:px-8 flex items-center justify-between bg-background shrink-0">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuClick}
          className="md:hidden w-10 h-10 flex items-center justify-center border border-white/10 hover:bg-white/5 rounded-full text-foreground cursor-pointer"
          aria-label="Open sidebar"
        >
          <List size={20} />
        </button>

        <div>
          <h1 className="text-lg font-bold text-foreground tracking-tight">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {userName && (
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs font-mono text-foreground-faint">
            WELCOME BACK,
          </span>
          <span className="text-xs font-mono font-bold text-accent">
            {userName.toUpperCase()}
          </span>
        </div>
      )}
    </header>
  );
}
