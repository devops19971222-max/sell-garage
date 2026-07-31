"use client";

import { IconMoon, IconSun } from "@/components/admin/admin-icons";
import { useBackofficeTheme } from "@/components/layout/backoffice-theme-provider";
import { Button } from "@/components/ui/button";

export function BackofficeThemeToggle() {
  const { theme, toggleTheme } = useBackofficeTheme();
  const isLight = theme === "light";

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="backoffice-head-bar-action gap-1.5 border border-line/70 bg-surface/50 px-2.5 text-paper-dk hover:border-line-strong hover:bg-surface-raised hover:text-paper sm:px-3"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
    >
      {isLight ? <IconMoon className="h-4 w-4" /> : <IconSun className="h-4 w-4" />}
      <span className="hidden sm:inline">{isLight ? "Dark" : "Light"}</span>
    </Button>
  );
}
