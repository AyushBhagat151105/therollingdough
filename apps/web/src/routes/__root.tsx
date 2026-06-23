import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../index.css?url";

import type { QueryClient } from "@tanstack/react-query";

export interface RouterAppContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title:
          "The Rolling Dough | Live Neapolitan Pizza Catering — Ahmedabad, Nadiad, Anand, Vadodara",
      },
      {
        name: "description",
        content:
          "Handcrafted live Neapolitan pizza catering for corporate events, birthdays, and private parties across Ahmedabad, Nadiad, Anand, and Vadodara. Call 8141908888 to book.",
      },
      { name: "theme-color", content: "#111110" },
      { property: "og:type", content: "website" },
      {
        property: "og:title",
        content: "The Rolling Dough | Live Fire Pizza Catering, Gujarat",
      },
      {
        property: "og:description",
        content:
          "Premium live Neapolitan pizza catering for your events across Gujarat.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),

  component: RootDocument,
});

function RootDocument() {
  return (
    // className="dark" enforces dark-only theme (our design is dark-only)
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="bg-background text-foreground antialiased">
        {/*
          No global header/nav here.
          Each route (landing, dashboard) renders its own Nav/Header
          to allow full-bleed layouts and route-specific nav styles.
        */}
        <Outlet />

        {/* Toast notifications — above all content */}
        <Toaster
          richColors
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "oklch(0.12 0.006 38)",
              border: "1px solid oklch(1 0 0 / 0.08)",
              color: "oklch(0.96 0.005 60)",
            },
          }}
        />

        <TanStackRouterDevtools position="bottom-left" />
        <Scripts />
      </body>
    </html>
  );
}
