"use client";

import { BackofficeHeadBar } from "@/components/layout/backoffice-head-bar";
import { BackofficeSidebar } from "@/components/layout/backoffice-sidebar";
import { useBackofficeTheme } from "@/components/layout/backoffice-theme-provider";
import { useEffect, useLayoutEffect, useState } from "react";

const DESKTOP_SIDEBAR_QUERY = "(min-width: 1024px)";

export function BackofficeShell({ children }: { children: React.ReactNode }) {
  const { theme } = useBackofficeTheme();
  // Always start open so SSR and the first client render match. Viewport sync runs after mount.
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useLayoutEffect(() => {
    const media = window.matchMedia(DESKTOP_SIDEBAR_QUERY);
    const syncSidebar = () => {
      setSidebarOpen(media.matches);
    };

    syncSidebar();
    media.addEventListener("change", syncSidebar);
    return () => media.removeEventListener("change", syncSidebar);
  }, []);

  useEffect(() => {
    const isDesktop = window.matchMedia(DESKTOP_SIDEBAR_QUERY).matches;
    if (isDesktop || !sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  function closeSidebar() {
    // On desktop the sidebar can stay open after navigation; only force-close the overlay drawer.
    if (!window.matchMedia(DESKTOP_SIDEBAR_QUERY).matches) {
      setSidebarOpen(false);
    }
  }

  return (
    <div className="backoffice-shell" data-theme={theme}>
      <div className="backoffice-shell-body">
        <BackofficeSidebar
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((current) => !current)}
          onNavigate={closeSidebar}
        />

        <div className="backoffice-shell-column">
          <BackofficeHeadBar
            sidebarOpen={sidebarOpen}
            onSidebarToggle={() => setSidebarOpen((current) => !current)}
          />

          <main className="backoffice-shell-main">
            <div className="backoffice-shell-content">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
