import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useBookingStats } from "@/lib/queries/bookings";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { House, Calendar, Clock, SignOut, X, CalendarBlank, Gear } from "@phosphor-icons/react";
import { Z } from "@/lib/z-index";
import { motion, AnimatePresence } from "motion/react";

interface DashboardSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  userName?: string;
  userEmail?: string;
}

export function DashboardSidebar({ isOpen, onClose, userName, userEmail }: DashboardSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: stats } = useBookingStats();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate({ to: "/login" });
    } catch (err) {
      console.error("Failed to sign out:", err);
    }
  };

  const navLinks = [
    {
      label: "Overview",
      to: "/dashboard" as const,
      icon: House,
      exact: true,
    },
    {
      label: "All Bookings",
      to: "/dashboard/bookings" as const,
      icon: CalendarBlank,
      search: {},
    },
    {
      label: "Pending Review",
      to: "/dashboard/bookings" as const,
      icon: Clock,
      search: { status: "PENDING" as const },
      badge: stats?.pending,
    },
    {
      label: "Calendar View",
      to: "/dashboard/calendar" as const,
      icon: Calendar,
    },
    {
      label: "Settings",
      to: "/dashboard/settings" as const,
      icon: Gear,
    },
  ];

  const isActive = (to: string, exact?: boolean, search?: any) => {
    const currentPath = location.pathname;
    const currentSearch: any = location.search;

    if (exact) {
      return currentPath === to;
    }

    if (currentPath.startsWith(to)) {
      if (search && search.status) {
        return currentSearch.status === search.status;
      }
      // If the link has no search but we are on a filtered page, only active if not matching others
      if (!search || Object.keys(search).length === 0) {
        return !currentSearch.status;
      }
      return true;
    }
    return false;
  };

  const sidebarContent = (
    <aside className="w-64 h-full bg-surface border-r border-white/8 flex flex-col justify-between overflow-y-auto">
      <div className="flex-1 flex flex-col">
        {/* Logo block */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/8">
          <Link to="/" className="flex items-center gap-2.5 text-foreground font-bold text-sm tracking-tight">
            <img
              src="/images/logo.jpg"
              alt="The Rolling Dough Logo"
              className="w-8 h-8 rounded-full object-cover border border-white/10"
            />
            <span>The Rolling Dough</span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden w-8 h-8 flex items-center justify-center text-foreground-faint hover:text-foreground border border-white/10 rounded-full"
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Section: Navigation */}
        <div className="px-3 py-6 space-y-1.5">
          <span className="px-4 text-[10px] font-mono uppercase tracking-[0.2em] text-foreground-faint block mb-3">
            Navigation
          </span>
          {navLinks.map((link) => {
            const active = isActive(link.to, link.exact, link.search);
            const Icon = link.icon;

            return (
              <Link
                key={link.label}
                to={link.to}
                search={link.search}
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group",
                  active
                    ? "bg-accent/5 border-l-2 border-accent text-accent font-semibold"
                    : "text-foreground-muted hover:text-foreground hover:bg-white/4 border-l-2 border-transparent"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={18}
                    className={cn(
                      "transition-colors",
                      active ? "text-accent" : "text-foreground-faint group-hover:text-foreground-muted"
                    )}
                  />
                  <span>{link.label}</span>
                </div>
                {link.badge !== undefined && link.badge > 0 && (
                  <span className={cn(
                    "text-[10px] font-mono px-2 py-0.5 rounded-full",
                    active ? "bg-accent text-background font-bold" : "bg-white/8 text-foreground-muted"
                  )}>
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer Profile Block */}
      <div className="p-4 border-t border-white/8 space-y-4">
        {userName && (
          <div className="flex flex-col px-2">
            <span className="text-sm font-semibold text-foreground truncate">{userName}</span>
            <span className="text-xs text-foreground-faint truncate">{userEmail}</span>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-surface-raised border border-white/8 text-foreground-muted hover:text-foreground rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer"
        >
          <SignOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-background/80 backdrop-blur-sm md:hidden"
              style={{ zIndex: Z.modal - 1 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />

            {/* Sidebar container */}
            <motion.div
              className="fixed top-0 bottom-0 left-0 w-64 md:hidden"
              style={{ zIndex: Z.modal }}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
