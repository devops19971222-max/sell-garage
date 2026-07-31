"use client";

import { IconMoon, IconSun } from "@/components/admin/admin-icons";
import { usePortalTheme } from "@/components/portal/portal-theme-provider";

export function PortalThemeToggle() {
  const { theme, toggleTheme } = usePortalTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      className="portal-theme-toggle"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      suppressHydrationWarning
    >
      {isLight ? <IconMoon className="h-4 w-4" /> : <IconSun className="h-4 w-4" />}
      <span className="portal-theme-toggle-label" suppressHydrationWarning>
        {isLight ? "Dark" : "Light"}
      </span>
    </button>
  );
}
